import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, ShaderMaterial, MeshBasicMaterial, MeshStandardMaterial,
  InstancedMesh, Object3D, Shape, ExtrudeGeometry, DirectionalLight, AmbientLight, VideoTexture, TextureLoader, Color, Vector2,
  LinearSRGBColorSpace, LinearFilter, RepeatWrapping, ColorManagement,
} from 'three';
import { reel, views, script, words, tag, texture } from './paint';
import { feed, shotList, yourHook } from '../../data/workflow';

/* One video, followed through four steps. The whole scene is a function of `t`:
   0 to 1 the feed, 1 to 2 the hook, 2 to 3 the shots, 3 to 4 the cut.
   Nothing runs on a timer, so scrolling back plays it backwards. */

ColorManagement.enabled = false; // hex values stay the hex values of the page
const INK = new Color('#07080c');
const CYAN = new Color('#5ee0f5');
const GREY = new Color('#59606f');
const PAPER = new Color('#f3f4f6');
const EMBER = '#ff6a3d';
const TALL = 16 / 9;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const between = (t, a, b) => clamp((t - a) / (b - a));
const ease = (t, a, b) => { const k = between(t, a, b); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };
const out = (t, a, b) => 1 - (1 - between(t, a, b)) ** 3;
const show = (t, a, b, c, d) => between(t, a, b) * (1 - between(t, c, d));

const plane = new PlaneGeometry(1, 1);
const VERTEX = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FRAGMENT = `
  uniform sampler2D a, b; uniform float wipe, opacity, dim, ring, line, radius, tall, flatness; uniform vec2 fit; uniform vec3 edge, ink; varying vec2 v;
  void main(){
    vec2 q = abs((v - .5) * vec2(1., tall)) - vec2(.5, .5 * tall) + radius;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius;
    float px = fwidth(d);
    vec2 at = (v - vec2(0., .5)) * fit + vec2(fit.x < 1. ? (1. - fit.x) * .5 : 0., .5);
    vec3 c = texture2D(a, at).rgb;
    if (wipe > 0.) c = mix(c, texture2D(b, at).rgb, step(v.x, wipe));
    float grey = dot(c, vec3(.3, .59, .11));
    vec3 raw = mix(vec3(grey), c, .32) * .52 + .24;
    c = mix(c, raw, step(1. - flatness, v.x) * step(.001, flatness));
    float cut = min(wipe > 0. && wipe < 1. ? abs(v.x - wipe) : 1., flatness > 0. && flatness < 1. ? abs(v.x - 1. + flatness) : 1.);
    c = mix(c, vec3(1.), 1. - smoothstep(.006, .012, cut));
    c = mix(ink, c, dim);
    c = mix(c, edge, ring * smoothstep(-line - px, -line, d));
    float alpha = (1. - smoothstep(-px, px * .25, d)) * opacity;
    if (alpha < .004) discard;
    gl_FragColor = vec4(c, alpha);
  }`;

class Card extends Mesh {
  constructor(map, { second = map, tall = TALL, radius = 0.07, fit = [1, 1] } = {}) {
    super(plane, new ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true,
      uniforms: {
        a: { value: map }, b: { value: second }, wipe: { value: 0 }, opacity: { value: 1 }, dim: { value: 1 }, ring: { value: 0 }, line: { value: 0.02 },
        radius: { value: radius }, tall: { value: tall }, flatness: { value: 0 }, fit: { value: new Vector2(...fit) }, edge: { value: CYAN.clone() }, ink: { value: INK },
      },
    }));
    this.tall = tall;
  }

  put({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, w = 1, opacity = 1, dim = 1, ring = 0, wipe = 0 }) {
    this.visible = opacity > 0.004;
    if (!this.visible) return;
    this.position.set(x, y, z);
    this.rotation.set(rx, ry, rz);
    this.scale.set(w, w * this.tall, 1);
    const u = this.material.uniforms;
    u.opacity.value = opacity; u.dim.value = dim; u.ring.value = ring; u.wipe.value = wipe;
  }
}

class Label extends Mesh {
  constructor(map, w, h) {
    super(plane, new MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    this.size = [w, h];
    this.renderOrder = 5;
  }

  put(x, y, z, opacity, s = 1) {
    this.visible = opacity > 0.004;
    this.position.set(x, y, z);
    this.scale.set(this.size[0] * s, this.size[1] * s, 1);
    this.material.opacity = opacity;
  }
}

function rounded(w, h, r) {
  const s = new Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
  s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

const load = (src) => new TextureLoader().loadAsync(src).then((map) => { map.wrapS = RepeatWrapping; return texture(map); });

// Everything is painted and handed over in small pieces, so the page never waits for the 3D part.
const breathe = () => new Promise((ok) => { setTimeout(ok, 0); });

export async function createScene({ canvas, video, seconds, wave }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = LinearSRGBColorSpace; // pictures go through untouched
  const [real, drawn] = await Promise.all([
    Promise.all(shotList.map((shot) => load(shot.src))),
    Promise.all(shotList.map((shot) => load(shot.sketch))),
    document.fonts.load('800 40px Inter'),
  ]);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 80);
  const sun = new DirectionalLight('#ffffff', 3.4); sun.position.set(-5, 6, 8);
  const rim = new DirectionalLight('#5ee0f5', 2.2); rim.position.set(7, 1, -2);
  scene.add(new AmbientLight('#ffffff', 0.5), sun, rim);

  // The feed
  const winners = feed.map((item, i) => [item.rank, i]).filter(([rank]) => rank >= 0).sort((a, b) => a[0] - b[0]).map(([, i]) => i); // left, middle, right
  const wall = [];
  for (const item of feed) {
    const map = reel(item);
    const card = new Card(map);
    const count = new Label(views(item.views, item.rank >= 0), 1.26, 0.36);
    scene.add(card, count);
    wall.push({ card, count, map });
    renderer.initTexture(map);
    await breathe();
  }
  const star = wall[winners[1]];

  // The hook: the winner, its frames in depth, and your version on the back
  const pack = new Group();
  const slices = Array.from({ length: 9 }, (_, i) => {
    const slice = new Card(star.map);
    slice.material.uniforms.edge.value = (i < 2 ? CYAN : GREY).clone();
    pack.add(slice);
    return slice;
  });
  for (const map of [...real, ...drawn]) { renderer.initTexture(map); await breathe(); }
  const front = new Card(star.map);
  const back = new Card(script(yourHook));
  back.rotation.y = Math.PI;
  pack.add(front, back);
  scene.add(pack);
  const first = new Label(tag('First 3 seconds'), 2.3, 0.57);
  const yours = new Label(tag('Your version'), 2.3, 0.57);
  scene.add(first, yours);

  // The shots
  const shots = shotList.map((shot, i) => {
    const card = new Card(drawn[i], { second: real[i] });
    const clip = new Card(real[i], { tall: 1, radius: 0.03 });
    const name = new Label(words(shot.name, { size: 54 }), 1.9, 0.356);
    scene.add(card, clip, name);
    return { card, clip, name };
  });

  // The voice: the film's own sound
  const sound = new Group();
  const bars = new InstancedMesh(plane, new MeshBasicMaterial({ color: '#9ba1ae', transparent: true }), wave.length);
  const dummy = new Object3D();
  wave.forEach((level, i) => {
    dummy.position.set(((i + 0.5) / wave.length - 0.5) * 7.6, 0, 0);
    dummy.scale.set(4.4 / wave.length, Math.max(0.03, (level / 100) * 0.92), 1);
    dummy.updateMatrix();
    bars.setMatrixAt(i, dummy.matrix);
  });
  bars.frustumCulled = false;
  sound.add(bars);
  scene.add(sound);

  // The playhead, the one orange thing
  const head = new Group();
  const ember = new MeshBasicMaterial({ color: EMBER, transparent: true });
  const stem = new Mesh(plane, ember); stem.scale.set(0.045, 2.5, 1);
  const flag = new Shape(); flag.moveTo(-0.16, 0.24); flag.lineTo(0.16, 0.24); flag.lineTo(0, 0);
  const cap = new Mesh(new ExtrudeGeometry(flag, { depth: 0.01, bevelEnabled: false }), ember); cap.position.y = 1.22;
  head.add(stem, cap);
  head.renderOrder = 6;
  scene.add(head);

  // The phone
  const phone = new Group();
  const PW = 3; const PH = 6.06;
  const shell = new Mesh(
    new ExtrudeGeometry(rounded(PW - 0.08, PH - 0.08, 0.42), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 4, curveSegments: 20 }),
    new MeshStandardMaterial({ color: '#8d94a3', roughness: 0.34, metalness: 0.55 }),
  );
  shell.position.z = -0.256;
  const poster = real[0];
  const live = new VideoTexture(video);
  live.minFilter = LinearFilter;
  const glassTall = (PH - 0.2) / (PW - 0.2);
  const fit = [clamp(TALL / glassTall, 0.5, 1), 1];
  const bezel = new Card(poster, { tall: PH / PW, radius: 0.15 });
  bezel.material.uniforms.dim.value = 0;
  const screen = new Card(poster, { tall: glassTall, radius: 0.125, fit });
  const island = new Card(poster, { tall: 0.28, radius: 0.13 });
  phone.add(shell, bezel, screen, island);
  scene.add(phone);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const tilt = -0.86;
  const desk = (x, y, sink) => ({ x, y: -3.05 - sink + y * Math.cos(tilt), z: 1.5 + y * Math.sin(tilt), rx: tilt });

  function pose(t) {
    const again = ease(t, 3.72, 3.96); // the same feed comes back behind the finished film
    const sort = ease(t, 0.5, 0.78);
    const leave = ease(t, 1, 1.16);

    wall.forEach(({ card, count }, i) => {
      const c = i % 4;
      const r = Math.floor(i / 4);
      const way = c % 2 ? 1 : -1;
      const slide = way * (1 - out(t, -0.6, 0.46)) * 4.2 + way * again * 0.4 * (t - 3.4);
      const turn = 1 - ease(t, 0.05, 0.5);
      const x = (c - 1.5) * 1.94;
      const y = (1 - r) * 3.2 + slide - 0.1;
      const z = -x * 0.62 * turn - 1.4 * turn;
      const rank = winners.indexOf(i);
      const seen = out(t, 0.16 + (c + r) * 0.02, 0.28 + (c + r) * 0.02);
      if (rank >= 0 && again === 0) {
        const wx = [-2.62, 0, 2.62][rank];
        const side = rank === 1 ? 0 : leave;
        const px = mix(x, wx, sort) + side * Math.sign(wx) * 4.6;
        const py = mix(y, 0.25, sort);
        const pz = mix(z, 1.5, sort);
        const w = mix(1.64, 2.36, sort);
        card.put({ x: px, y: py, z: pz, ry: -0.42 * turn, w, ring: ease(t, 0.46, 0.56), opacity: rank === 1 ? Number(t < 1) : 1 - side, dim: 1 - side * 0.6 });
        const gone = rank === 1 ? leave : side;
        count.put(px, mix(py - 1.05, py - 2.55, sort), pz + 0.05, seen * (1 - gone), mix(1, 1.9, sort));
      } else {
        const back = Math.max(sort, again);
        const dim = again ? 0.34 * again : mix(1, 0.24, sort) * (1 - leave);
        card.put({ x: x * (1 + back * 0.12), y, z: mix(z, -3, back), ry: -0.42 * turn, w: 1.64, dim, opacity: again ? again : 1 - leave });
        count.put(x * (1 + back * 0.12), y - 1.05, mix(z, -3, back) + 0.04, again ? 0 : seen * (1 - leave) * mix(1, 0.4, sort));
      }
    });

    // Hook
    const open = ease(t, 1.1, 1.34) * (1 - ease(t, 1.6, 1.74));
    const flip = ease(t, 1.72, 1.9);
    const lift = ease(t, 2, 2.2);
    pack.visible = t >= 1 && t < 3.2;
    if (pack.visible) {
      const w = mix(mix(2.36, 2.95, ease(t, 1, 1.2)), 1.5, lift);
      pack.position.set(-1.05 * open, mix(mix(0.25, -0.2, leave), 2.42, lift) + ease(t, 3, 3.16) * 4, mix(1.5, 1, leave) - lift * 0.8);
      pack.rotation.set(0.1 * open, -0.72 * open + Math.PI * flip, 0);
      const facing = Math.cos(pack.rotation.y) > 0;
      front.put({ w, ring: 1 - flip, opacity: Number(facing) });
      back.put({ ry: Math.PI, w, z: -0.01, opacity: Number(!facing) * (1 - ease(t, 3.02, 3.16)) });
      slices.forEach((slice, i) => {
        const keep = i < 2;
        const fall = keep ? 0 : between(t, 1.42 + (8 - i) * 0.012, 1.6 + (8 - i) * 0.012) ** 2;
        slice.put({
          x: fall * (1.5 + i * 0.2), y: -fall * 11, z: -(i + 1) * 0.56 * open - 0.02 * (i + 1), rz: -fall * 0.7, w, ring: 1,
          dim: keep ? 0.86 : 0.44 - i * 0.025, opacity: open > 0.01 && fall < 1 ? 1 : 0,
        });
      });
    }
    first.put(-0.75, 3.02, 1.6, show(t, 1.28, 1.36, 1.62, 1.68));
    yours.put(0, 3.02, 1.6, show(t, 1.88, 1.94, 2, 2.06));

    // Shots, then clips
    const sink = ease(t, 3.72, 3.92) * 4.5;
    const clips = 1 - ease(t, 3.72, 3.9);
    shots.forEach(({ card, clip, name }, i) => {
      const deal = ease(t, 2.08 + i * 0.045, 2.32 + i * 0.045);
      const lay = ease(t, 3 + i * 0.025, 3.18 + i * 0.025);
      const side = i - 1.5;
      const fan = { x: side * 1.98, y: -0.78 - Math.abs(side) * 0.1, z: 0.4 + Math.abs(side) * 0.25 };
      const cw = 1.86;
      const left = side * (cw + 0.06) - cw / 2;
      const spot = desk(left + 0.28, 0.72, sink);
      card.put({
        x: mix(mix(0, fan.x, deal), spot.x, lay), y: mix(mix(2.42, fan.y, deal), spot.y, lay), z: mix(mix(0.1 - i * 0.02, fan.z, deal), spot.z + 0.02, lay),
        rx: tilt * lay, ry: -side * 0.13 * deal * (1 - lay) + (1 - deal) * 0.5, rz: -side * 0.035 * deal * (1 - lay),
        w: mix(mix(1.3, 1.82, deal), 0.56, lay), wipe: ease(t, 2.42 + i * 0.06, 2.58 + i * 0.06), opacity: deal > 0 && t < 3.3 ? 1 : 0,
      });
      const grow = out(t, 3.17 + i * 0.02, 3.3 + i * 0.02);
      const width = mix(0.5625, cw, grow);
      const at = desk(left + width / 2, 0.72, sink);
      clip.visible = grow > 0 && clips > 0;
      if (clip.visible) {
        clip.position.set(at.x, at.y, at.z);
        clip.rotation.set(tilt, 0, 0);
        clip.scale.set(width, 1, 1);
        const u = clip.material.uniforms;
        u.tall.value = 1 / width; u.radius.value = 0.07 / width; u.fit.value.set(Math.max(1, width / 0.5625), 1); u.opacity.value = clips;
      }
      name.put(fan.x, fan.y - 1.84, fan.z + 0.1, show(t, 2.3 + i * 0.045, 2.38 + i * 0.045, 2.98, 3.03));
    });

    const land = ease(t, 3.04, 3.24);
    const bed = desk(0, -0.52, sink);
    sound.visible = t > 2.66 && clips > 0;
    bars.count = Math.round(between(t, 2.68, 2.88) * wave.length);
    sound.position.set(0, mix(-3.42, bed.y, land), mix(0.6, bed.z, land));
    sound.rotation.x = tilt * land;
    bars.material.color.set('#9ba1ae').lerp(PAPER, between(t, 3.5, 3.6));
    bars.material.opacity = clips;

    // Cut
    const rise = ease(t, 3.2, 3.48);
    phone.visible = rise > 0;
    phone.position.set(0, mix(9.5, mix(1.12, 0.1, again), rise), mix(-0.6, 0.9, again));
    phone.rotation.set(mix(-0.5, 0.02, rise), mix(-1.5, mix(-0.3, 0.16, again), rise) + pointer.x * 0.16, 0);
    phone.scale.setScalar(mix(0.92, 1.16, again));
    bezel.scale.set(PW, PH, 1); bezel.position.z = 0.002;
    screen.scale.set(PW - 0.2, PH - 0.2, 1); screen.position.z = 0.012;
    screen.material.uniforms.flatness.value = 1 - ease(t, 3.5, 3.66);
    island.scale.set(0.72, 0.2, 1); island.position.set(0, PH / 2 - 0.3, 0.022); island.material.uniforms.dim.value = 0;

    head.visible = t > 3.26 && clips > 0;
    ember.opacity = between(t, 3.26, 3.32) * clips;
    const where = seconds ? video.currentTime / seconds : 0;
    const spot = desk((clamp(where) - 0.5) * 7.6, 0.12, sink);
    head.position.set(spot.x, spot.y + 0.05, spot.z + 0.06);
    head.rotation.x = tilt;
  }

  let now = 0;
  let level = 0;
  const render = () => {
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    camera.position.x = pointer.x * 1.1;
    camera.position.y = level - pointer.y * 0.7;
    camera.lookAt(0, level, 0);
    pose(now);
    renderer.render(scene, camera);
  };

  await breathe();
  await renderer.compileAsync(scene, camera);

  return {
    render,
    at(t) { now = t; },
    aim(x, y) { pointer.tx = x; pointer.ty = y; },
    drifting: () => Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002,
    // The film takes over from its first frame as soon as it can play.
    film(on) {
      const map = on ? live : poster;
      screen.material.uniforms.a.value = map;
      screen.material.uniforms.b.value = map;
    },
    // `top` and `foot` are the pixels the menu and the subtitle need.
    size(w, h, ratio, top, foot) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const half = Math.tan((camera.fov * Math.PI) / 360) * 2;
      const tall = Math.max((8.1 * h) / (h - top - foot), 8.9 / camera.aspect);
      camera.position.z = tall / half;
      level = ((top - foot) / 2 / h) * tall;
      camera.updateProjectionMatrix();
    },
    dispose() {
      scene.traverse((item) => {
        if (!item.isMesh) return;
        const m = item.material;
        [m.map, m.uniforms?.a?.value, m.uniforms?.b?.value].forEach((map) => map?.dispose());
        m.dispose();
        if (item.geometry !== plane) item.geometry.dispose();
      });
      live.dispose();
      renderer.dispose();
    },
  };
}
