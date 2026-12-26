import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';

// Every flat picture in the scene that is not a photo is painted here, once.
const INK = '#07080c';
const PAPER = '#f3f4f6';
const CYAN = '#5ee0f5';
const TEXT = 'Inter, -apple-system, "Segoe UI", sans-serif';

export function texture(source) {
  const map = source.isTexture ? source : new CanvasTexture(source);
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  map.anisotropy = 8;
  return map;
}

function board(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  return texture(canvas);
}

const box = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const oval = (c, x, y, rx, ry, fill, turn = 0) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2); c.fill(); };
const shape = (c, path, fill) => { c.fillStyle = fill; c.fill(new Path2D(path)); };

function wrap(c, text, width) {
  const lines = [];
  text.split(' ').forEach((word) => {
    const last = lines[lines.length - 1];
    if (last && c.measureText(`${last} ${word}`).width <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  });
  return lines;
}

const SKIN = '#8b92a1';
const HAIR = '#23272f';
const DEEP = '#363c48';
const SOFT = '#626a79';

function person(c, { x = 180, y = 330, s = 1, hand, mask, spots, towel } = {}) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  oval(c, 0, -8, 104, 128, HAIR);
  box(c, -108, -8, 216, 190, 60, HAIR);
  shape(c, 'M-190 340C-186 214-120 176-44 160h88c76 16 142 54 146 180z', DEEP);
  box(c, -34, 84, 68, 96, 30, '#787f8e');
  oval(c, 0, 10, 74, 96, SKIN);
  if (mask) { oval(c, 0, 14, 66, 88, '#c9cdd6'); oval(c, -28, -6, 17, 11, SKIN); oval(c, 28, -6, 17, 11, SKIN); oval(c, 0, 52, 24, 12, SKIN); }
  oval(c, -28, -4, 8, 6, HAIR);
  oval(c, 28, -4, 8, 6, HAIR);
  oval(c, 0, 52, 19, 8, '#4a505d');
  if (spots) [[-44, 34], [-32, 52], [-50, 56], [42, 38], [50, 58], [34, 64], [-12, -46], [16, -52]].forEach(([dx, dy]) => oval(c, dx, dy, 6, 6, '#565d6b'));
  if (towel) { oval(c, 0, -86, 98, 58, '#c9cdd6'); oval(c, 26, -128, 46, 30, '#b4bac6'); }
  if (hand) shape(c, 'M64 330C60 230 70 170 46 92c-6-22 22-30 32-10l22 46c26 6 44 30 46 62l12 140z', '#a0a7b5');
  c.restore();
}
function bottle(c, x, y, s, fill = '#a9b0be') {
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -16, -112, 32, 40, 8, SOFT); box(c, -44, -78, 88, 190, 20, fill); box(c, -28, -14, 56, 68, 6, DEEP); c.restore();
}

// Skincare Reels as anyone would recognise them. Drawn, so nobody's real video is used.
const scenes = {
  night: (c) => { oval(c, 292, 214, 34, 34, SOFT); person(c, { y: 380, towel: true }); },
  ranked: (c) => { [0, 1, 2, 3].forEach((i) => bottle(c, 62 + i * 78, 440, 0.72, ['#c9cdd6', '#a9b0be', '#8b92a1', '#737a89'][i])); box(c, 0, 520, 360, 120, 0, DEEP); },
  haul: (c) => { box(c, 76, 330, 208, 230, 16, SOFT); c.strokeStyle = SOFT; c.lineWidth = 10; c.beginPath(); c.arc(180, 330, 46, Math.PI, 0); c.stroke(); bottle(c, 130, 300, 0.5); bottle(c, 226, 306, 0.44, '#c9cdd6'); box(c, 76, 350, 208, 210, 16, SOFT); },
  mask: (c) => person(c, { y: 390, mask: true }),
  before: (c) => { box(c, 180, 0, 180, 640, 0, '#454c5a'); c.save(); c.beginPath(); c.rect(0, 0, 180, 640); c.clip(); person(c, { y: 390, spots: true }); c.restore(); c.save(); c.beginPath(); c.rect(180, 0, 180, 640); c.clip(); person(c, { y: 390 }); c.restore(); box(c, 177, 0, 6, 640, 0, PAPER); },
  texture: (c) => { oval(c, 180, 420, 128, 84, '#a9b0be'); oval(c, 160, 398, 88, 48, '#c9cdd6'); oval(c, 214, 440, 40, 18, '#8b92a1', -0.4); },
  unbox: (c) => { shape(c, 'M60 400l120-50 120 50-120 54z', SOFT); shape(c, 'M60 400l120 54v136L60 530z', DEEP); shape(c, 'M300 400l-120 54v136l120-60z', '#4a505d'); bottle(c, 180, 350, 0.7, '#c9cdd6'); },
  mirror: (c) => { c.strokeStyle = SOFT; c.lineWidth = 12; c.beginPath(); c.ellipse(180, 380, 128, 178, 0, 0, 7); c.stroke(); c.save(); c.beginPath(); c.ellipse(180, 380, 122, 172, 0, 0, 7); c.clip(); person(c, { y: 390, s: 0.78 }); c.restore(); },
  tools: (c) => { box(c, 0, 470, 360, 170, 0, DEEP); box(c, 52, 300, 34, 180, 17, '#a9b0be'); oval(c, 69, 292, 40, 24, '#c9cdd6'); bottle(c, 180, 400, 0.8); box(c, 262, 330, 44, 150, 10, SOFT); },
  washing: (c) => person(c, { y: 392, hand: true }),
  marks: (c) => person(c, { y: 396, s: 1.12, spots: true }),
  stopped: (c) => { person(c, { x: 150, y: 400 }); bottle(c, 292, 476, 0.74, '#c9cdd6'); },
};

// Text the way the apps set it: each line on its own white label.
function labels(c, text, y, size, { fill = PAPER, ink = '#0b0d12', width = 290, x = 180 } = {}) {
  c.font = `800 ${size}px ${TEXT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.letterSpacing = '-0.5px';
  const step = size * 1.42;
  wrap(c, text, width).forEach((line, i) => {
    const w = c.measureText(line).width + size * 0.8;
    box(c, x - w / 2, y + i * step, w, step + 1, size * 0.28, fill);
    c.fillStyle = ink;
    c.fillText(line, x, y + i * step + step * 0.52);
  });
  c.letterSpacing = '0px';
}

const heart = 'M0 9C-14-1-15-12-7-13c4 0 6 3 7 5 1-2 3-5 7-5 8 1 7 12-7 22z';
const bubble = 'M-13 0a13 12 0 1 1 6 10l-7 3 2-6a12 12 0 0 1-1-7z';
const plane = 'M-13-10L14-1-13 8l4-9z';

export const reel = ({ kind, text }) => board(360, 640, (c) => {
  const sky = c.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, '#4b5261');
  sky.addColorStop(1, '#1c2029');
  c.fillStyle = sky;
  c.fillRect(0, 0, 360, 640);
  scenes[kind](c);
  const foot = c.createLinearGradient(0, 440, 0, 640);
  foot.addColorStop(0, 'rgba(7,8,12,0)');
  foot.addColorStop(1, 'rgba(7,8,12,0.82)');
  c.fillStyle = foot;
  c.fillRect(0, 440, 360, 200);
  labels(c, text, 64, 33);
  [heart, bubble, plane].forEach((icon, i) => { c.save(); c.translate(326, 392 + i * 52); c.scale(1.25, 1.25); shape(c, icon, PAPER); c.restore(); });
});

// The play mark and the number under a Reel.
export const views = (count, won) => board(420, 120, (c) => {
  c.font = `800 82px ${TEXT}`;
  c.textBaseline = 'middle';
  c.letterSpacing = '-2px';
  const w = c.measureText(count).width;
  const x = (420 - w - 62) / 2;
  c.fillStyle = won ? CYAN : '#c9cdd6';
  c.beginPath();
  c.moveTo(x, 32); c.lineTo(x + 44, 60); c.lineTo(x, 88);
  c.closePath();
  c.fill();
  c.fillText(count, x + 62, 63);
});

// Your own version of the hook: same idea, your words.
export const script = (text) => board(540, 960, (c) => {
  c.fillStyle = PAPER;
  c.fillRect(0, 0, 540, 960);
  c.fillStyle = INK;
  c.font = `800 80px ${TEXT}`;
  c.letterSpacing = '-3.4px';
  c.textBaseline = 'alphabetic';
  const lines = wrap(c, text, 456);
  const top = 480 - (lines.length * 92) / 2 + 70;
  lines.forEach((line, i) => c.fillText(line, 44, top + i * 92));
});

export const words = (text, { size = 60, fill = PAPER, w = 512, h = 96, weight = 600, font = TEXT } = {}) => board(w, h, (c) => {
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = fill;
  c.letterSpacing = weight > 500 ? '-1px' : '0px';
  c.fillText(text, w / 2, h / 2 + 2);
});

export const tag = (text) => board(420, 104, (c) => {
  c.font = `700 50px ${TEXT}`;
  c.letterSpacing = '-1px';
  const w = c.measureText(text).width + 64;
  box(c, (420 - w) / 2, 8, w, 88, 44, CYAN);
  c.fillStyle = INK;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 210, 54);
});
