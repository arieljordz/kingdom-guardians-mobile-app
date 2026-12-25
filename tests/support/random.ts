/** Repeatable random numbers from 0 up to 1, so a failing run can be replayed from its seed. */
export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}
