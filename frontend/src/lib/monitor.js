// Drives the picture above the timeline. Three sources, one screen:
//   still(film, second)  the frame at that second, from the film's frame sheet
//   preview(film)        a silent six seconds, starting on the poster frame
//   play(film, second)   the full film, muted, from that second
// The canvas always holds the last good frame, so a swap never flashes.

const cache = new Map();

export function loadImage(src) {
  if (!cache.has(src)) {
    const image = new Image();
    image.src = src;
    const entry = { image, ready: false, promise: null };
    entry.promise = image.decode().then(() => { entry.ready = true; return image; }, () => null);
    cache.set(src, entry);
  }
  return cache.get(src);
}

export default class Monitor {
  constructor({ canvas, video, onShape, onTime, onEnd }) {
    Object.assign(this, { canvas, video, onShape, onTime, onEnd });
    this.context = canvas.getContext('2d');
    this.turn = 0;      // every new request makes older ones stale
    this.source = null; // 'preview' | 'film' | null
    this.film = null;
    this.running = false;
    this.tick = this.tick.bind(this);
    this.ended = () => this.onEnd(this.source);
    video.addEventListener('ended', this.ended);
  }

  draw(film, image, frame) {
    const wide = film.ratio > 1;
    const width = wide ? 960 : 540;
    const height = wide ? 540 : 960;
    if (this.canvas.width !== width) { this.canvas.width = width; this.canvas.height = height; }
    const { cols, rows } = film;
    const w = frame === undefined ? image.naturalWidth : image.naturalWidth / cols;
    const h = frame === undefined ? image.naturalHeight : image.naturalHeight / rows;
    const x = frame === undefined ? 0 : (frame % cols) * w;
    const y = frame === undefined ? 0 : Math.floor(frame / cols) * h;
    this.context.drawImage(image, x, y, w, h, 0, 0, width, height);
    this.onShape(wide);
  }

  cover() {
    this.source = null;
    this.video.style.opacity = 0;
    this.video.pause();
  }

  still(film, second) {
    const turn = ++this.turn;
    this.film = film;
    this.cover();
    const frame = Math.min(film.frames - 1, Math.max(0, Math.floor((second / film.seconds) * film.frames)));
    const sheet = loadImage(film.sheet);
    if (sheet.ready) { this.draw(film, sheet.image, frame); return; }
    const poster = loadImage(film.poster);
    if (poster.ready) this.draw(film, poster.image);
    else poster.promise.then((image) => { if (image && turn === this.turn && !sheet.ready) this.draw(film, image); });
    sheet.promise.then((image) => { if (image && turn === this.turn) this.draw(film, image, frame); });
  }

  async preview(film) {
    const turn = ++this.turn;
    this.film = film;
    this.cover();
    const image = await loadImage(film.poster).promise;
    if (turn !== this.turn) return;
    if (image) this.draw(film, image);
    this.start(turn, film.preview, 0, 'preview');
  }

  poster(film) {
    const turn = ++this.turn;
    this.film = film;
    this.cover();
    loadImage(film.poster).promise.then((image) => { if (image && turn === this.turn) this.draw(film, image); });
  }

  play(film, second) {
    const turn = ++this.turn;
    this.film = film;
    this.start(turn, film.full, second, 'film');
  }

  start(turn, src, second, source) {
    const { video } = this;
    const stale = () => turn !== this.turn;
    const reveal = () => {
      if (stale()) return;
      this.source = source;
      video.style.opacity = 1;
      this.run();
    };
    const begin = () => {
      if (stale()) return;
      if (Math.abs(video.currentTime - second) > 1) return; // this server cannot seek: the still is right, the video would not be
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(reveal);
      else video.addEventListener('timeupdate', reveal, { once: true });
      video.play().catch(() => {}); // blocked autoplay keeps the still
    };
    const seek = () => {
      if (stale()) return;
      if (!second) { begin(); return; }
      video.addEventListener('seeked', begin, { once: true });
      video.currentTime = second;
    };
    const url = new URL(src, document.baseURI).href;
    if (video.src === url && video.readyState >= 1) { if (second) seek(); else { video.currentTime = 0; begin(); } return; }
    video.addEventListener('loadedmetadata', seek, { once: true });
    video.src = url;
    video.load();
  }

  get second() {
    if (!this.source) return null;
    return this.source === 'preview' ? this.film.start + this.video.currentTime : this.video.currentTime;
  }

  run() {
    if (this.running) return;
    this.running = true;
    requestAnimationFrame(this.tick);
  }

  tick() {
    if (!this.source || this.video.paused) { this.running = false; return; }
    this.onTime(this.film, this.second);
    requestAnimationFrame(this.tick);
  }

  stop() { this.video.pause(); }

  resume() {
    if (!this.source) return false;
    this.video.play().then(() => this.run(), () => {});
    return true;
  }

  destroy() {
    this.turn += 1;
    this.source = null;
    this.video.removeEventListener('ended', this.ended);
    this.video.pause();
    this.video.removeAttribute('src');
    this.video.load();
  }
}
