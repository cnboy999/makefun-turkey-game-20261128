// A tiny seeded random number generator (mulberry32), so a screenshot
// scene staged with a seed always plays out the same way.
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from an array with the given random function. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

/** A random number between min and max with the given random function. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}
