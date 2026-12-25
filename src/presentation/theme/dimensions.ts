export const MIN_TOUCH_SIZE = 48;
export const MAX_CONTENT_WIDTH = 860;

export const iconSize = { sm: 16, md: 22, lg: 30, xl: 44 } as const;

/** Screens at least this wide and tall, such as tablets, get larger controls. */
export const LARGE_SCREEN = { width: 900, height: 560 } as const;

export function isLargeScreen({ width, height }: { width: number; height: number }): boolean {
  return width >= LARGE_SCREEN.width && height >= LARGE_SCREEN.height;
}
