import { findNearestWithin } from '@/engine/math/geometry';
import { createViewport, mapToScreen, screenToMap } from '@/engine/math/viewport';
import { findTappedPad } from '@/presentation/game/battlefieldLayout';

describe('viewport', () => {
  it('centers the map when the screen is wider than the map', () => {
    expect(createViewport(1000, 450)).toEqual({ scale: 0.5, offsetX: 100, offsetY: 0 });
  });

  it('centers the map when the screen is taller than the map', () => {
    expect(createViewport(800, 600)).toEqual({ scale: 0.5, offsetX: 0, offsetY: 75 });
  });

  it('has no viewport before layout', () => {
    expect(createViewport(0, 0)).toBeNull();
  });

  it('converts to the screen and back', () => {
    const viewport = createViewport(915, 360)!;
    const point = screenToMap(viewport, mapToScreen(viewport, { x: 320, y: 540 }));
    expect(point.x).toBeCloseTo(320);
    expect(point.y).toBeCloseTo(540);
  });
});

describe('pad selection', () => {
  const pads = [
    { id: 'a', position: { x: 400, y: 400 } },
    { id: 'b', position: { x: 800, y: 400 } },
  ];
  const viewport = createViewport(800, 450)!;

  it('selects a tapped pad', () => {
    expect(findTappedPad(pads, viewport, { x: 200, y: 200 })?.id).toBe('a');
  });

  it('ignores taps away from pads', () => {
    expect(findTappedPad(pads, viewport, { x: 300, y: 200 })).toBeNull();
  });

  it('keeps a 48 point touch target when the map is small', () => {
    const small = createViewport(320, 180)!;
    expect(findTappedPad(pads, small, { x: 80 + 23, y: 80 })?.id).toBe('a');
    expect(findTappedPad(pads, small, { x: 80 + 25, y: 80 })).toBeNull();
  });

  it('breaks ties by order', () => {
    expect(findNearestWithin(pads, { x: 600, y: 400 }, 200)?.id).toBe('a');
  });
});
