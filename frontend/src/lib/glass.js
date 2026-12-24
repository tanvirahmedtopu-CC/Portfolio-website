// Liquid glass, in two parts.
// Every browser gets styles/glass.css: blur, a rim that catches the light, a highlight that follows the pointer.
// Chromium on a computer can also run an SVG filter on whatever is behind an element, so there the rim
// really bends the picture, the way the edge of a thick lens does. Safari and Firefox cannot do that yet.

let tooSlow = false;
const canBend = () => !tooSlow && !!navigator.userAgentData?.brands?.some(({ brand }) => brand === 'Chromium')
  && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// How far light shifts at each step in from the edge of a rounded glass slab. Steep at the rim, flat inside.
const STEPS = 128;
const shift = (() => {
  const steps = Array.from({ length: STEPS }, (_, i) => {
    const t = (i + 0.5) / STEPS;
    const rest = (1 - t) ** 4;
    const height = (1 - rest) ** 0.25;
    const slope = Math.atan((1 - t) ** 3 / (1 - rest) ** 0.75);
    return Math.tan(slope - Math.asin(Math.sin(slope) / 1.5)) * (height * 0.8 + 0.2);
  });
  const top = Math.max(...steps);
  return steps.map((value) => value / top);
})();

// Red moves a pixel sideways, green moves it up or down. 128 leaves it where it is.
function drawMap(width, height, radius, bezel) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const image = context.createImageData(width, height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const px = x + 0.5 - width / 2;
      const py = y + 0.5 - height / 2;
      const qx = Math.abs(px) - width / 2 + radius;
      const qy = Math.abs(py) - height / 2 + radius;
      let nx = 0;
      let ny = 0;
      let inside;
      if (qx > 0 && qy > 0) {
        const length = Math.hypot(qx, qy);
        inside = radius - length;
        nx = (qx / length) * Math.sign(px);
        ny = (qy / length) * Math.sign(py);
      } else if (qx > qy) {
        inside = radius - qx;
        nx = Math.sign(px);
      } else {
        inside = radius - qy;
        ny = Math.sign(py);
      }
      const at = Math.max(0, inside) / bezel;
      const pull = at >= 1 ? 0 : shift[Math.min(STEPS - 1, Math.floor(at * STEPS))] * 127;
      image.data.set([128 - nx * pull, 128 - ny * pull, 128, 255], (y * width + x) * 4);
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

const SVG = 'http://www.w3.org/2000/svg';
const lenses = new Map(); // one filter per size, shared by every element of that size
let shelf;

// Red, green and blue bend by slightly different amounts, which leaves the faint colored edge real glass has.
const channel = (name, row, scale) => `
  <feDisplacementMap in="soft" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="${name}0"/>
  <feColorMatrix in="${name}0" values="${[0, 1, 2].map((i) => (i === row ? ['1 0 0', '0 1 0', '0 0 1'][i] : '0 0 0')).map((part) => `${part} 0 0`).join(' ')} 0 0 0 1 0" result="${name}"/>`;

function lens(width, height, radius, { bezel, depth, blur, split = true }) {
  const key = [width, height, radius, bezel, depth, blur].join('-');
  if (lenses.has(key)) return lenses.get(key);
  if (!shelf) {
    shelf = document.createElementNS(SVG, 'svg');
    shelf.setAttribute('width', 0);
    shelf.setAttribute('height', 0);
    shelf.setAttribute('aria-hidden', 'true');
    shelf.style.position = 'absolute';
    document.body.append(shelf);
  }
  const filter = document.createElementNS(SVG, 'filter');
  filter.id = `lens-${key.replace(/\./g, '_')}`;
  Object.entries({ x: 0, y: 0, width, height, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })
    .forEach(([name, value]) => filter.setAttribute(name, value));
  filter.innerHTML = `
    <feImage href="${drawMap(width, height, radius, bezel)}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="map"/>
    <feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="soft"/>
    ${split
    ? `${channel('r', 0, depth * 2.24)}${channel('g', 1, depth * 2)}${channel('b', 2, depth * 1.76)}
    <feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>`
    : `<feDisplacementMap in="soft" in2="map" scale="${depth * 2}" xChannelSelector="R" yChannelSelector="G"/>`}`;
  shelf.append(filter);
  lenses.set(key, filter.id);
  return filter.id;
}

// Bending costs a lot without a graphics card. If scrolling stutters, every lens becomes plain blurred glass for good.
let watching = false;
function watchSpeed() {
  if (watching) return;
  watching = true;
  let running = false;
  let until = 0;
  let last = 0;
  let seen = 0;
  let slow = 0;
  const tick = (now) => {
    const gap = now - last;
    last = now;
    seen += 1;
    if (gap > 40) slow += 1;
    if (seen >= 45) {
      if (slow > 15) {
        tooSlow = true;
        document.querySelectorAll('[data-lens]').forEach((el) => delete el.dataset.lens);
        window.removeEventListener('scroll', wake);
        return;
      }
      seen = 0;
      slow = 0;
    }
    if (now < until) requestAnimationFrame(tick); else running = false;
  };
  const wake = () => {
    const now = performance.now();
    until = now + 150;
    if (running) return;
    running = true;
    last = now;
    requestAnimationFrame(tick);
  };
  window.addEventListener('scroll', wake, { passive: true });
}

// Returns a ref callback. React 19 runs what it returns when the element goes away.
const glass = (options) => (el) => {
  if (!el) return undefined;
  const bend = canBend();
  let wait;

  const fit = () => {
    if (tooSlow) return;
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    if (!width || !height) return;
    const half = Math.min(width, height) / 2;
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, half);
    el.style.setProperty('--lens', `url(#${lens(width, height, radius, { ...options, bezel: Math.min(options.bezel, half) })})`);
    el.dataset.lens = '';
  };
  const observer = bend && new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(fit, 90); });
  if (observer) { observer.observe(el); watchSpeed(); }

  // The highlight sits where the pointer or finger is, and the bright part of the rim turns to face it.
  const light = (event) => {
    const box = el.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    el.style.setProperty('--gx', `${((x / box.width) * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${((y / box.height) * 100).toFixed(1)}%`);
    el.style.setProperty('--ga', `${(Math.atan2(y - box.height / 2, x - box.width / 2) * (180 / Math.PI) + 90).toFixed(0)}deg`);
  };
  const dim = () => ['--gx', '--gy', '--ga'].forEach((name) => el.style.removeProperty(name));
  el.addEventListener('pointermove', light, { passive: true });
  el.addEventListener('pointerdown', light, { passive: true });
  el.addEventListener('pointerleave', dim);

  return () => {
    clearTimeout(wait);
    if (observer) observer.disconnect();
    el.removeEventListener('pointermove', light);
    el.removeEventListener('pointerdown', light);
    el.removeEventListener('pointerleave', dim);
  };
};

// One shape of glass per job, made once so React keeps the same ref between renders.
export const pill = glass({ bezel: 16, depth: 15, blur: 3 });
export const bar = glass({ bezel: 18, depth: 18, blur: 7 });
export const panel = glass({ bezel: 24, depth: 24, blur: 8, split: false }); // large, so one pass instead of three
