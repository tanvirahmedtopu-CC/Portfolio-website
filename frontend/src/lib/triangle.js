// The brand's play triangle as a clip-path that grows from a point until it covers the screen.
// Shape follows the mark: left edge at -a, tip at +2a, 1.7a tall on each side.
const points = (x, y, a) => [
  [x - a, y - 1.7 * a],
  [x + 2 * a, y],
  [x - a, y + 1.7 * a],
].map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`);

const covering = () => 1.5 * (window.innerWidth + window.innerHeight);

// Size grows by a constant factor per step, so the edge moves evenly across the screen.
const sizeAt = (from, progress) => from * Math.pow(covering() / from, progress);

export const triangleWindow = (x, y, from, progress) => `polygon(${points(x, y, sizeAt(from, progress)).join(', ')})`;

export const triangleHole = (x, y, from, progress) => {
  const [a, b, c] = points(x, y, sizeAt(from, progress));
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${a}, ${b}, ${c}, ${a})`;
};
