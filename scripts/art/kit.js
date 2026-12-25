/** Small drawing helpers shared by the art scripts. */
const fs = require('node:fs');
const path = require('node:path');

// Installed with React Native Skia, which draws the game itself.
const CanvasKitInit = require('canvaskit-wasm/bin/canvaskit.js');

const ROOT = path.join(__dirname, '..', '..');
const INK = '#2B2118';

/** Repeatable random numbers, so regenerating the art never changes it. */
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

async function createKit() {
  const kit = await CanvasKitInit();
  const color = (value) => kit.parseColorString(value);

  const toPath = (svg) => {
    const shape = kit.Path.MakeFromSVGString(svg);
    if (!shape) throw new Error(`Invalid path: ${svg}`);
    return shape;
  };

  /**
   * A fill is a color, `{ colors, from, to }` for a linear blend,
   * or `{ colors, center, radius }` for a radial one.
   */
  const createPaint = (fill, { blur = 0, alpha } = {}) => {
    const paint = new kit.Paint();
    paint.setAntiAlias(true);
    if (typeof fill === 'string') {
      paint.setColor(color(fill));
    } else {
      const colors = fill.colors.map(color);
      const stops = fill.stops ?? null;
      const { Clamp } = kit.TileMode;
      paint.setShader(
        fill.radius
          ? kit.Shader.MakeRadialGradient(fill.center, fill.radius, colors, stops, Clamp)
          : kit.Shader.MakeLinearGradient(fill.from, fill.to, colors, stops, Clamp),
      );
    }
    if (alpha !== undefined) paint.setAlphaf(alpha);
    if (blur) paint.setMaskFilter(kit.MaskFilter.MakeBlur(kit.BlurStyle.Normal, blur, true));
    return paint;
  };

  /** Wraps a canvas with the few operations the artwork needs. */
  const createPen = (canvas) => {
    const pen = {
      fill(svg, fill, options) {
        canvas.drawPath(toPath(svg), createPaint(fill, options));
      },
      line(svg, stroke, width, options) {
        const paint = createPaint(stroke, options);
        paint.setStyle(kit.PaintStyle.Stroke);
        paint.setStrokeWidth(width);
        paint.setStrokeJoin(kit.StrokeJoin.Round);
        paint.setStrokeCap(kit.StrokeCap.Round);
        canvas.drawPath(toPath(svg), paint);
      },
      /** A filled shape with a dark outline. */
      shape(svg, fill, width = 5, outline = INK) {
        pen.line(svg, outline, width * 2);
        pen.fill(svg, fill);
      },
      oval(x, y, radiusX, radiusY, fill, options) {
        canvas.drawOval(
          kit.LTRBRect(x - radiusX, y - radiusY, x + radiusX, y + radiusY),
          createPaint(fill, options),
        );
      },
      /** An outlined circle. */
      ball(x, y, radius, fill, width = 5, outline = INK) {
        pen.oval(x, y, radius + width, radius + width, outline);
        pen.oval(x, y, radius, radius, fill);
      },
      /** Draws only inside a shape, for shading that follows its edge. */
      inside(svg, draw) {
        canvas.save();
        canvas.clipPath(toPath(svg), kit.ClipOp.Intersect, true);
        draw();
        canvas.restore();
      },
      at(x, y, scale, draw, { flip = false, angle = 0 } = {}) {
        canvas.save();
        canvas.translate(x, y);
        canvas.rotate(angle, 0, 0);
        canvas.scale(flip ? -scale : scale, scale);
        draw();
        canvas.restore();
      },
    };
    return pen;
  };

  /** Draws on a `width` x `height` grid and saves it as a PNG that is `pixelWidth` wide. */
  const save = (file, { width, height, pixelWidth = width }, draw) => {
    const scale = pixelWidth / width;
    const surface = kit.MakeSurface(Math.round(width * scale), Math.round(height * scale));
    const canvas = surface.getCanvas();
    canvas.clear(kit.TRANSPARENT);
    canvas.scale(scale, scale);
    draw(createPen(canvas));
    const target = path.join(ROOT, 'assets', file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, Buffer.from(surface.makeImageSnapshot().encodeToBytes()));
    surface.delete();
  };

  return { save };
}

module.exports = { createKit, createRandom, INK };
