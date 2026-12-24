// Drives the picture on the film cards. Three sources, always on the card of the film that is up:
//   still(film, second)  the frame at that second, from the film's frame sheet
//   preview(film)        a silent six seconds, starting on the poster frame
//   play(film, second)   the full film, muted, from that second
// Every card has its poster, and a canvas on top that holds the last good frame, so a swap never flashes.
// There is only one video element. It moves to whichever card needs it.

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
  // cardOf(film) gives { screen, canvas }: where that film's picture goes.
  constructor({ cardOf, onTime, onEnd }) {
    Object.assign(this, { cardOf, onTime, onEnd });
    const video = document.createElement('video');
    Object.assign(video, { muted: true, playsInline: true, preload: 'none', tabIndex: -1 });
    ['muted', 'playsinline'].forEach((name) => video.setAttribute(name, '')); // Safari reads the attributes
    video.setAttribute('aria-hidden', 'true');
    this.video = video;
    this.turn = 0;      // every new request makes older ones stale
    this.source = null; // 'preview' | 'film' | null
    this.film = null;
    this.running = false;
    this.tick = this.tick.bind(this);
    this.ended = () => this.onEnd(this.source);
    video.addEventListener('ended', this.ended);
  }

  draw(film, image, w, h, x = 0, y = 0) {
    const { canvas } = this.cardOf(film);
    const wide = film.ratio > 1;
    const width = wide ? 960 : 540;
    const height = wide ? 540 : 960;
    if (canvas.width !== width) { canvas.width = width; canvas.height = height; }
    canvas.getContext('2d').drawImage(image, x, y, w, h, 0, 0, width, height);
    canvas.style.transition = 'none';
    canvas.style.opacity = 1;
  }

  // Take the video off, leaving its last frame behind so nothing jumps.
  cover() {
    const { video } = this;
    if (this.source && video.videoWidth) this.draw(this.film, video, video.videoWidth, video.videoHeight);
    this.source = null;
    video.style.opacity = 0;
    video.pause();
  }

  // The card that loses its turn goes back to its poster while it moves aside.
  turnTo(film) {
    this.cover();
    if (this.film && this.film !== film) this.rest(this.film);
    this.film = film;
    return ++this.turn;
  }

  rest(film) {
    const { canvas } = this.cardOf(film);
    canvas.style.transition = 'opacity 450ms ease';
    canvas.style.opacity = 0;
  }

  still(film, second) {
    const turn = this.turnTo(film);
    const frame = Math.min(film.frames - 1, Math.max(0, Math.floor((second / film.seconds) * film.frames)));
    const show = (image) => {
      if (!image || turn !== this.turn) return;
      const w = image.naturalWidth / film.cols;
      const h = image.naturalHeight / film.rows;
      this.draw(film, image, w, h, (frame % film.cols) * w, Math.floor(frame / film.cols) * h);
    };
    const sheet = loadImage(film.sheet);
    if (sheet.ready) show(sheet.image); else sheet.promise.then(show);
  }

  poster(film) {
    this.turnTo(film);
    this.rest(film);
  }

  async preview(film) {
    const turn = this.turnTo(film);
    this.rest(film);
    await loadImage(film.poster).promise;
    if (turn === this.turn) this.start(turn, film.preview, 0, 'preview');
  }

  play(film, second) {
    if (this.film !== film) this.turnTo(film);
    this.start(++this.turn, film.full, second, 'film');
  }

  start(turn, src, second, source) {
    const { video, film } = this;
    const { screen } = this.cardOf(film);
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
    if (video.parentNode !== screen) screen.append(video);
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
    this.video.remove();
  }
}
