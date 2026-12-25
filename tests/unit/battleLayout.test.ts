import { getCatalog } from '@/content';
import { mapToScreen, normalizedToMap } from '@/engine/math/viewport';
import { getRoadPoints, layoutEntrances, ROAD_WIDTH } from '@/presentation/game/battlefieldLayout';
import { createBattleLayout, getContentRows, HUD } from '@/presentation/game/battleLayout';
import { scatterDecorations } from '@/presentation/game/terrain';

const { levels } = getCatalog();
const noInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const notch = { top: 0, right: 24, bottom: 0, left: 47 };
const screens = [
  { name: 'small phone', width: 568, height: 320, insets: noInsets },
  { name: '16:9 phone', width: 640, height: 360, insets: noInsets },
  { name: 'long phone', width: 800, height: 360, insets: noInsets },
  { name: 'notched phone', width: 844, height: 390, insets: notch },
  { name: 'tablet', width: 1024, height: 768, insets: noInsets },
  { name: 'wide tablet', width: 1280, height: 800, insets: noInsets },
];
const cases = screens.flatMap((screen) =>
  levels.map((level) => ({ screen, level, title: `${level.id} on a ${screen.name}` })),
);

describe('battle layout', () => {
  it.each(cases)('keeps every pad and entrance clear of the controls: $title', (entry) => {
    const { screen, level } = entry;
    const { insets } = screen;
    const layout = createBattleLayout(screen, insets, getContentRows(level))!;
    const { viewport, hudScale, mode } = layout;
    const side = mode === 'corners' ? HUD.corner * hudScale : 0;
    const top = insets.top + (mode === 'band' ? HUD.band * hudScale : 0);
    const bottom = screen.height - insets.bottom - HUD.bar * hudScale;
    const isBetweenSides = (x: number) =>
      x > insets.left + side && x < screen.width - insets.right - side;

    for (const pad of level.buildPads) {
      const { x, y } = mapToScreen(viewport, normalizedToMap(pad.position));
      expect(isBetweenSides(x)).toBe(true);
      expect(y).toBeGreaterThan(top);
      expect(y).toBeLessThan(bottom);
    }
    for (const { position } of layoutEntrances(level)) {
      expect(isBetweenSides(mapToScreen(viewport, position).x)).toBe(true);
    }
  });

  it('chooses the arrangement and control size that fit the screen', () => {
    const rows = getContentRows(levels[0]!);
    const layouts = screens.map((screen) => createBattleLayout(screen, screen.insets, rows)!);
    expect(new Set(layouts.map(({ mode }) => mode))).toEqual(new Set(['band', 'corners']));
    expect(layouts.map(({ controlSize }) => controlSize)).toEqual([
      'compact',
      'compact',
      'regular',
      'regular',
      'large',
      'large',
    ]);
  });

  it('has no layout before the screen is measured', () => {
    const rows = getContentRows(levels[0]!);
    expect(createBattleLayout({ width: 0, height: 0 }, noInsets, rows)).toBeNull();
  });

  it('leaves room above the road for the head and health bar of a boss', () => {
    const level = levels.find(({ id }) => id === 'guardian-grove')!;
    const roadTop = Math.min(...getRoadPoints(level).flatMap((road) => road.map(({ y }) => y)));
    expect(roadTop - getContentRows(level).top).toBeGreaterThan(170);
  });
});

describe('scenery', () => {
  it.each(levels.map((level) => ({ level, id: level.id })))(
    'never stands on a road or a build pad: $id',
    ({ level }) => {
      const decorations = scatterDecorations(level);
      expect(decorations.length).toBeGreaterThan(50);
      const pads = level.buildPads.map((pad) => normalizedToMap(pad.position));
      const corners = getRoadPoints(level).flat();
      for (const { position, width } of decorations) {
        const coversPad = pads.some(
          (pad) =>
            Math.abs(position.x - pad.x) < width / 2 &&
            position.y > pad.y - 40 &&
            position.y - width / 2 < pad.y + 40,
        );
        expect(coversPad).toBe(false);
        const isOnRoad = corners.some(
          ({ x, y }) => Math.hypot(position.x - x, position.y - y) < ROAD_WIDTH / 2,
        );
        expect(isOnRoad).toBe(false);
      }
    },
  );

  it('looks the same every time', () => {
    expect(scatterDecorations(levels[0]!)).toEqual(scatterDecorations(levels[0]!));
  });
});
