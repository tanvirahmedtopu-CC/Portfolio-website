import work from './selectedWork.json';
import timeline from './timeline.json';

const base = `${process.env.PUBLIC_URL}/media/work/`;

export const kinds = [
  { id: 'short', label: 'Short-form' },
  { id: 'brand', label: 'Brand stories' },
  { id: 'ai', label: 'AI creative' },
];

export const films = work.map((film) => ({
  ...film,
  ...timeline[film.id],
  poster: `${base}${film.id}.jpg`,
  preview: `${base}${film.id}-preview.mp4`,
  full: `${base}${film.id}.mp4`,
  sheet: `${base}${film.id}-scrub.webp`,
  strip: `${base}${film.id}-strip.webp`,
  stripPhone: `${base}${film.id}-strip-m.webp`,
}));

const sum = (list) => list.reduce((total, film) => total + film.seconds, 0);

// One lane per category. Each lane fills the full width on its own time scale.
export const lanes = kinds.map((kind) => {
  const list = films.filter((film) => film.kind === kind.id);
  return { ...kind, films: list, seconds: sum(list) };
});

export const ordered = lanes.flatMap((lane) => lane.films);
export const totalSeconds = sum(films);

// The idle tour alternates categories so all three show up early.
export const tour = Array.from({ length: Math.max(...lanes.map((lane) => lane.films.length)) })
  .flatMap((_, i) => lanes.map((lane) => lane.films[i]))
  .filter(Boolean);

export const clock = (seconds) => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const spoken = (seconds) => {
  const s = Math.round(seconds);
  const minutes = Math.floor(s / 60);
  return minutes ? `${minutes} min ${s % 60} sec` : `${s} sec`;
};

// The original archives, unchanged.
export const archives = [
  { label: 'Short-form', href: 'https://drive.google.com/drive/folders/1rpsEctlFC1fhBX-n28FU6CuWxGXqFOSh' },
  { label: 'Reels and TikTok', href: 'https://www.dropbox.com/scl/fo/2xoof6h8131dbzdv7luww/h?rlkey=g5rymfh0hon8e1s73v1e9up6l&dl=0' },
  { label: 'AI experiments', href: 'https://drive.google.com/drive/folders/1MwIFRFtv1z4P43IohW4jMdSsobFwogVg' },
];
