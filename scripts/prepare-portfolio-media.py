"""Create portable web copies. Originals are never modified.
Usage: python3 scripts/prepare-portfolio-media.py '/path/to/sample videos' [film-id ...]
Requires ffmpeg and ffprobe on PATH.
"""
import concurrent.futures, json, pathlib, subprocess, sys
source = pathlib.Path(sys.argv[1])
target = pathlib.Path(__file__).resolve().parents[1] / 'frontend/public/media/work'
target.mkdir(parents=True, exist_ok=True)
items = [
 ('motion-story','Recent Motion edit (1).mp4','A course for under £5.50 a day','Motion graphics promo','short',2),
 ('ai-product','AI Product AD (UGC).mp4','A product film with no shoot','AI product film','ai',3),
 ('restaurant','Halloween & Kids Promotion 02 (1) (1).mp4','Eat first, play later','Restaurant campaign, Marugame Udon','brand',6),
 ('skincare','Skin care 07 (1).mp4','The case for glycerin','Skincare education','short',3),
 ('west-coast','West coast electrical-ad2 (1).mp4','Renewables, from the roof','Local service ad','brand',3),
 ('ai-ugc','ai-ugc-08 (1).mp4','The turmeric mask','AI UGC with an AI presenter','ai',3),
 ('parenting','Few things can trigger us more as parents than when our kids say they want to do an activity and.mp4','When your child refuses to try','Parenting tips','short',3),
 ('new-year',"FFP (Dec 27) 2025 New Year's Page (1).mp4",'A fresh start','Social campaign','brand',3),
 ('bloc','BLOC GM Interview pt.1  (1) (1).mp4','The GM at The BLOC, LA','Store interview, Marugame Udon','brand',15),
 ('real-estate','Real State 07 (2).mp4','The Risk Takers, on real estate','Podcast clip','short',6),
 ('arcads','15 seconds UGC style - Arcads video asset (2) (1).mp4','Jasi recovery serum','AI UGC ad with an AI presenter','ai',3),
 ('psp','PSP Video 03.mp4','Shelter Shoutout: Paws of War','Long-form edit','brand',10),
 ('hp-printer','HP_Printer_-_4_Easy_Methods_to_Connect_under_10MB.mp4','Get an HP printer on WiFi','YouTube explainer, HP Tech Takes','brand',15),
]
# HP leads its category on the page.
ORDER=['motion-story','ai-product','hp-printer']
def web_ready(v,fmt):
 """Already small H.264: copying it beats compressing it twice."""
 return v['codec_name']=='h264' and v['width']<=1280 and int(fmt['bit_rate'])<900_000
def process(item):
 slug,file,title,category,kind,start=item; p=source/file
 probe=json.loads(subprocess.check_output(['ffprobe','-v','quiet','-show_format','-show_streams','-of','json',str(p)]))
 v=next(s for s in probe['streams'] if s['codec_type']=='video'); duration=float(probe['format']['duration'])
 base=['ffmpeg','-hide_banner','-loglevel','error','-y','-threads','2']
 subprocess.run(base+['-ss',str(start),'-i',str(p),'-frames:v','1','-vf',"scale='if(gt(a,1),min(1280,iw),640)':-2",'-q:v','3',str(target/f'{slug}.jpg')],check=True)
 subprocess.run(base+['-ss',str(start),'-i',str(p),'-t','7','-an','-vf','scale=360:-2,fps=24','-c:v','libx264','-preset','fast','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart',str(target/f'{slug}-preview.mp4')],check=True)
 film=['-c','copy'] if web_ready(v,probe['format']) else ['-vf',"scale='min(720,iw)':-2",'-c:v','libx264','-preset','fast','-crf','25','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k']
 subprocess.run(base+['-i',str(p),*film,'-movflags','+faststart',str(target/f'{slug}.mp4')],check=True)
 print('Prepared',slug,flush=True)
 return dict(id=slug,title=title,category=category,kind=kind,duration=f'{int(duration)//60}:{int(duration)%60:02}',landscape=v['width']>v['height'])
# Name films to prepare only those; the rest of the list stays as it is.
wanted=set(sys.argv[2:]) or {item[0] for item in items}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: fresh={film['id']:film for film in pool.map(process,[item for item in items if item[0] in wanted])}
listing=pathlib.Path(__file__).resolve().parents[1]/'frontend/src/data/selectedWork.json'
films={film['id']:film for film in json.loads(listing.read_text())}|fresh if listing.exists() else fresh
rank={item[0]:i for i,item in enumerate(items)}
films=sorted(films.values(),key=lambda film:(ORDER.index(film['id']) if film['id'] in ORDER else len(ORDER)+rank[film['id']]))
listing.write_text(json.dumps(films,indent=2,ensure_ascii=False)+'\n')
