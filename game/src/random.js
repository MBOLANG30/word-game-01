// random.js — a tiny seeded random number generator.
//
// Word Morph must be deterministic for its screenshots: the same seed must
// always build the same round (same start word, same target, same frozen
// letter). Math.random is never used for gameplay; every random choice goes
// through a mulberry32 generator created from the seed in the URL
// (?seed=1). Mulberry32 is small, fast, and good enough for picking words.

/**
 * Create a mulberry32 generator from an integer seed.
 * Returns a function that yields a float in [0, 1) on every call.
 */
export function createRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [0, n) from `rng`. Throws when n is not a positive integer. */
export function nextInt(rng, n) {
  if (!Number.isInteger(n) || n <= 0) throw new RangeError('nextInt needs a positive integer bound');
  return Math.floor(rng() * n);
}

/** One random element of `arr` (arr must be non-empty). */
export function pick(rng, arr) {
  return arr[nextInt(rng, arr.length)];
}

/** A shuffled copy of `arr` (Fisher-Yates, driven by `rng`). */
export function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = nextInt(rng, i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
