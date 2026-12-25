import { MAX_STARS } from '@/domain/scoring';

/** Filled and empty stars, so the rating never depends on color. */
export function formatStars(stars: number): string {
  return '★'.repeat(stars) + '☆'.repeat(MAX_STARS - stars);
}

export function describeStars(stars: number): string {
  return `${stars} of ${MAX_STARS} stars`;
}
