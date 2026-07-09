// Deterministic seeded randomness. Same contract as generative art practice:
// seed → identical stream, forever, on every platform. No Math.random anywhere.

// xmur3 string hash → 32-bit seeds for sfc32.
export function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

// sfc32: fast, solid 32-bit PRNG.
export function sfc32(a, b, c, d) {
  return function () {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}

export class Rand {
  constructor(seed) {
    const s = String(seed);
    const h = xmur3(s);
    this.r = sfc32(h(), h(), h(), h());
  }
  // float in [0, 1)
  dec() { return this.r(); }
  // float in [a, b)
  num(a, b) { return a + (b - a) * this.r(); }
  // integer in [a, b] inclusive
  int(a, b) { return Math.floor(this.num(a, b + 1)); }
  // pick one element
  choice(arr) { return arr[this.int(0, arr.length - 1)]; }
  // true with probability p
  bool(p = 0.5) { return this.r() < p; }
  // Fisher-Yates shuffle (returns a new array)
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}
