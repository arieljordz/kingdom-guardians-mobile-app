/**
 * Draws the app icon, splash image and store graphics, so the project owns all of its art.
 * Run with: npm run generate:icons
 */
const fs = require('node:fs');
const path = require('node:path');

// Installed with React Native Skia, which draws the game itself.
const CanvasKitInit = require('canvaskit-wasm/bin/canvaskit.js');

const ROOT = path.join(__dirname, '..');
const COLORS = {
  background: '#1F2A24',
  backgroundLight: '#3E5A45',
  gold: '#F2C14E',
  goldDark: '#A87416',
  blue: '#2F5DA8',
  blueDark: '#1D3D73',
  stone: '#F6F1E1',
  stoneDark: '#C9BFA3',
  dark: '#2A2112',
};

/** All shapes are drawn on a 1024 x 1024 square, centered on 512,512. */
const SIZE = 1024;
const SHIELD =
  'M 512 150 C 620 215 720 235 830 235 V 500 C 830 690 700 815 512 885 C 324 815 194 690 194 500 V 235 C 304 235 404 215 512 150 Z';
const TOWER =
  'M 352 330 H 422 V 382 H 477 V 330 H 547 V 382 H 602 V 330 H 672 V 462 L 632 502 V 706 H 392 V 502 L 352 462 Z';
const TOWER_SHADE = 'M 547 330 V 382 H 602 V 330 H 672 V 462 L 632 502 V 706 H 547 Z';
const DOOR = 'M 462 706 V 632 C 462 565 562 565 562 632 V 706 Z';
const WINDOW = 'M 497 440 H 527 V 512 H 497 Z';

async function main() {
  const kit = await CanvasKitInit();

  const fill = (color) => {
    const paint = new kit.Paint();
    paint.setAntiAlias(true);
    paint.setColor(kit.parseColorString(color));
    return paint;
  };
  const stroke = (color, width) => {
    const paint = fill(color);
    paint.setStyle(kit.PaintStyle.Stroke);
    paint.setStrokeWidth(width);
    paint.setStrokeJoin(kit.StrokeJoin.Round);
    return paint;
  };
  const shape = (svg) => kit.Path.MakeFromSVGString(svg);

  const drawBackground = (canvas) => {
    const paint = fill(COLORS.background);
    paint.setShader(
      kit.Shader.MakeRadialGradient(
        [512, 440],
        720,
        [kit.parseColorString(COLORS.backgroundLight), kit.parseColorString(COLORS.background)],
        null,
        kit.TileMode.Clamp,
      ),
    );
    canvas.drawRect(kit.LTRBRect(0, 0, SIZE, SIZE), paint);
  };

  const drawCrest = (canvas) => {
    canvas.drawPath(shape(SHIELD), stroke(COLORS.goldDark, 76));
    canvas.drawPath(shape(SHIELD), stroke(COLORS.gold, 52));
    canvas.drawPath(shape(SHIELD), fill(COLORS.blue));
    canvas.save();
    canvas.clipPath(shape(SHIELD), kit.ClipOp.Intersect, true);
    canvas.drawRect(kit.LTRBRect(512, 0, SIZE, SIZE), fill(COLORS.blueDark));
    canvas.restore();
    canvas.drawPath(shape(TOWER), fill(COLORS.stone));
    canvas.drawPath(shape(TOWER_SHADE), fill(COLORS.stoneDark));
    canvas.drawPath(shape(DOOR), fill(COLORS.dark));
    canvas.drawPath(shape(WINDOW), fill(COLORS.dark));
  };

  /** One color with the tower cut out, for Android's themed icons. */
  const drawSilhouette = (canvas) => {
    canvas.saveLayer();
    canvas.drawPath(shape(SHIELD), fill('#FFFFFF'));
    const eraser = fill('#000000');
    eraser.setBlendMode(kit.BlendMode.Clear);
    canvas.drawPath(shape(TOWER), eraser);
    canvas.restore();
    canvas.drawPath(shape(DOOR), fill('#FFFFFF'));
  };

  const save = (file, pixels, scale, draw, { isOpaque = false } = {}) => {
    const surface = kit.MakeSurface(pixels, pixels);
    const canvas = surface.getCanvas();
    canvas.clear(isOpaque ? kit.parseColorString(COLORS.background) : kit.TRANSPARENT);
    canvas.scale(pixels / SIZE, pixels / SIZE);
    if (isOpaque) drawBackground(canvas);
    canvas.translate(512, 512);
    canvas.scale(scale, scale);
    canvas.translate(-512, -512);
    draw?.(canvas);
    const target = path.join(ROOT, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, Buffer.from(surface.makeImageSnapshot().encodeToBytes()));
    surface.delete();
  };

  /** Google Play's banner: the crest above a road, with towers on both sides. */
  const saveFeatureGraphic = (file) => {
    const [width, height] = [1024, 500];
    const surface = kit.MakeSurface(width, height);
    const canvas = surface.getCanvas();
    canvas.drawRect(kit.LTRBRect(0, 0, width, height), fill('#5E8C4A'));
    const road = shape('M -40 400 C 220 300 330 470 512 410 C 700 345 800 470 1064 350');
    canvas.drawPath(road, stroke('#7A5C38', 104));
    canvas.drawPath(road, stroke('#D2B07A', 86));
    const drawAt = (x, y, scale, draw) => {
      canvas.save();
      canvas.translate(x, y);
      canvas.scale(scale, scale);
      canvas.translate(-512, -512);
      draw();
      canvas.restore();
    };
    const drawTower = () => {
      canvas.drawPath(shape(TOWER), stroke(COLORS.dark, 24));
      canvas.drawPath(shape(TOWER), fill(COLORS.stone));
      canvas.drawPath(shape(TOWER_SHADE), fill(COLORS.stoneDark));
      canvas.drawPath(shape(DOOR), fill(COLORS.dark));
      canvas.drawPath(shape(WINDOW), fill(COLORS.dark));
    };
    drawAt(160, 190, 0.5, drawTower);
    drawAt(864, 190, 0.5, drawTower);
    drawAt(512, 250, 0.56, () => drawCrest(canvas));
    fs.writeFileSync(
      path.join(ROOT, file),
      Buffer.from(surface.makeImageSnapshot().encodeToBytes()),
    );
    surface.delete();
  };

  save('assets/icon.png', 1024, 1, drawCrest, { isOpaque: true });
  save('assets/favicon.png', 48, 1.1, drawCrest);
  save('assets/splash-icon.png', 1024, 1, drawCrest);
  // Android crops adaptive icons, so the crest stays inside the middle two thirds.
  save('assets/android-icon-background.png', 512, 1, null, { isOpaque: true });
  save('assets/android-icon-foreground.png', 512, 0.68, drawCrest);
  save('assets/android-icon-monochrome.png', 432, 0.68, drawSilhouette);
  save('store/google-play-icon.png', 512, 1, drawCrest, { isOpaque: true });
  saveFeatureGraphic('store/google-play-feature-graphic.png');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
