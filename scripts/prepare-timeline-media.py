"""Build the extra media the scrubbable Work timeline needs, from the web films
already in frontend/public/media/work. Run it after prepare-portfolio-media.py
whenever a film is added or replaced.

Usage: python3 scripts/prepare-timeline-media.py [film-id ...]
Requires ffmpeg (with libwebp) and ffprobe on PATH.

For every film it writes:
  {id}-preview.mp4       6 seconds, silent, 540 px wide (idle playback)
  {id}-scrub.webp        a sheet of evenly spaced frames (scrubbing)
  {id}-strip.webp        thumbnails inside the clip on wide screens
  {id}-strip-m.webp      thumbnails inside the clip on phones
and the exact duration, sheet layout and audio waveform in
frontend/src/data/timeline.json. Pass --data-only to refresh just that file, or
--strips when a category gained or lost a film: its other clips change width.
"""
import array, concurrent.futures, json, math, pathlib, statistics, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
WORK = ROOT / 'frontend/public/media/work'
DATA = ROOT / 'frontend/src/data'
films = json.loads((DATA / 'selectedWork.json').read_text())

# Second at which the poster was taken (see prepare-portfolio-media.py), so the
# preview starts on the same frame and the swap is invisible.
POSTER_AT = {'motion-story': 2, 'ai-product': 3, 'restaurant': 6, 'skincare': 3, 'west-coast': 3,
             'ai-ugc': 3, 'parenting': 3, 'new-year': 3, 'bloc': 15, 'real-estate': 6, 'arcads': 3, 'psp': 10, 'hp-printer': 15}
# Films full of plain title cards: their clip shows the busiest frame of each stretch, not the first.
BUSIEST = {'hp-printer'}
COLS = 6
LANE_PX = 1072      # widest lane on desktop
LANE_H = 72         # clip height
PHONE_PX_PER_S = 7  # clip width per second on phones

def ff(*args):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-threads', '2', *map(str, args)], check=True)

def probe(path):
    out = json.loads(subprocess.check_output(['ffprobe', '-v', 'quiet', '-show_format', '-show_streams', '-of', 'json', str(path)]))
    v = next(s for s in out['streams'] if s['codec_type'] == 'video')
    return float(v.get('duration') or out['format']['duration']), v['width'], v['height']

info = {f['id']: probe(WORK / f"{f['id']}.mp4") for f in films}
lane_total = {}
for f in films:
    lane_total[f['kind']] = lane_total.get(f['kind'], 0) + info[f['id']][0]

def busiest(src, dur, n, tries=9):
    """The second with the most detail in each of n equal stretches."""
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(src), '-vf', f'fps={n * tries / dur:.6f},scale=48:27,format=gray', '-f', 'rawvideo', '-'],
                         check=True, capture_output=True).stdout
    size = 48 * 27
    scores = [statistics.pstdev(raw[i * size:(i + 1) * size]) for i in range(len(raw) // size)]
    return [max(range(k * tries, min((k + 1) * tries, len(scores))), key=scores.__getitem__) * dur / (n * tries) for k in range(n)]

def strip(src, dur, w, h, width_px, out):
    thumb = LANE_H * w / h
    n = max(2, math.ceil(width_px / thumb))
    if src.stem in BUSIEST:
        inputs = [part for t in busiest(src, dur, n) for part in ('-ss', f'{t:.2f}', '-t', '0.1', '-i', src)]
        ff(*inputs, '-filter_complex', ''.join(f'[{i}:v]trim=end_frame=1,setpts=PTS-STARTPTS,scale=-2:{LANE_H * 2}[f{i}];' for i in range(n))
           + ''.join(f'[f{i}]' for i in range(n)) + f'hstack=inputs={n}', '-frames:v', 1, '-c:v', 'libwebp', '-quality', 62, out)
        return
    ff('-i', src, '-vf', f'fps={n / dur:.6f}:round=up,scale=-2:{LANE_H * 2},tile={n}x1', '-frames:v', 1, '-c:v', 'libwebp', '-quality', 62, out)

def waveform(src, dur, width_px):
    """Loudness per 3 px of clip, 0 to 100, scaled to the film's own peak."""
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(src), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
                         check=True, capture_output=True).stdout
    pcm = array.array('h', raw[:len(raw) // 2 * 2])
    n = max(24, round(width_px / 3))
    size = max(1, len(pcm) // n)
    level = [math.sqrt(sum(v * v for v in pcm[i * size:(i + 1) * size:4]) / max(1, size // 4)) for i in range(n)]
    top = max(level) or 1
    return [max(4, round(100 * (v / top) ** 0.7)) for v in level]

def process(film):
    id_, src = film['id'], WORK / f"{film['id']}.mp4"
    dur, w, h = info[id_]
    start = min(POSTER_AT.get(id_, 3), max(0, dur - 6))
    n = max(18, min(48, round(dur / 2)))
    n = math.ceil(n / COLS) * COLS
    lane_px = LANE_PX * dur / lane_total[film['kind']]
    entry = {'seconds': round(dur, 2), 'start': start, 'ratio': round(w / h, 4), 'frames': n, 'cols': COLS,
             'rows': n // COLS, 'wave': waveform(src, dur, lane_px)}
    if DATA_ONLY:
        return id_, entry
    if not STRIPS_ONLY:
        frames(id_, src, start, dur, w, h, n)
    strip(src, dur, w, h, lane_px, WORK / f'{id_}-strip.webp')
    strip(src, dur, w, h, dur * PHONE_PX_PER_S, WORK / f'{id_}-strip-m.webp')
    print('Prepared', id_, flush=True)
    return id_, entry

def frames(id_, src, start, dur, w, h, n):
    width = 540 if h > w else 960
    ff('-ss', start, '-i', src, '-t', 6, '-an', '-vf', f"scale='min({width},iw)':-2,fps=30", '-c:v', 'libx264', '-preset', 'slow',
       '-crf', 27, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', WORK / f'{id_}-preview.mp4')
    fw = 270 if h > w else 480
    ff('-i', src, '-vf', f'fps={n / dur:.6f}:round=up,scale={fw}:-2,tile={COLS}x{n // COLS}', '-frames:v', 1,
       '-c:v', 'libwebp', '-quality', 55, WORK / f'{id_}-scrub.webp')

DATA_ONLY = '--data-only' in sys.argv
STRIPS_ONLY = '--strips' in sys.argv
wanted = {a for a in sys.argv[1:] if not a.startswith('--')} or {f['id'] for f in films}
target = DATA / 'timeline.json'
data = json.loads(target.read_text()) if target.exists() else {}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    data.update(dict(pool.map(process, [f for f in films if f['id'] in wanted])))
lines = ',\n'.join(f'  {json.dumps(f["id"])}: {json.dumps(data[f["id"]])}' for f in films if f['id'] in data)
target.write_text('{\n' + lines + '\n}\n')
