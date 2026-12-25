/** Small drawing helpers shared by the art scripts. */
const fs = require('node:fs');
const path = require('node:path');

// Installed with React Native Skia, which draws the game itself.
const CanvasKitInit = require('canvaskit-wasm/bin/full/canvaskit.js');

const { createRandom } = require('./random');
const { render } = require('./sculpt');

const ROOT = path.join(__dirname, '..', '..');
const INK = '#2B2118';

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

  const encode = (surface, file) => {
    const target = path.join(ROOT, 'assets', file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const { JPEG, PNG, WEBP } = kit.ImageFormat;
    const format = { '.jpg': JPEG, '.png': PNG, '.webp': WEBP }[path.extname(file)];
    const bytes = surface.makeImageSnapshot().encodeToBytes(format, 88);
    if (!bytes) throw new Error(`Could not encode ${file}`);
    fs.writeFileSync(target, Buffer.from(bytes));
    surface.delete();
  };

  const toImage = ({ width, height }, pixels) =>
    kit.MakeImage(
      {
        width,
        height,
        alphaType: kit.AlphaType.Unpremul,
        colorType: kit.ColorType.RGBA_8888,
        colorSpace: kit.ColorSpace.SRGB,
      },
      pixels,
      width * 4,
    );

  /** Renders a 3D model at twice its size, scales it down and lets bright parts bloom. */
  const drawModel = ({ build, width, height, pixelWidth = width, backdrop, ...camera }) => {
    const scale = pixelWidth / width;
    const result = render(build, { width, height, scale: scale * 2, ...camera });
    const surface = kit.MakeSurface(pixelWidth, Math.round(height * scale));
    const canvas = surface.getCanvas();
    canvas.clear(kit.TRANSPARENT);
    if (backdrop) {
      const { width: w, height: h } = { width: pixelWidth, height: height * scale };
      canvas.drawPaint(
        createPaint({ colors: backdrop, center: [w * 0.4, h * 0.35], radius: w * 0.75 }),
      );
    }
    canvas.scale(0.5, 0.5);
    const draw = (pixels, paint) =>
      canvas.drawImageOptions(
        toImage(result, pixels),
        0,
        0,
        kit.FilterMode.Linear,
        kit.MipmapMode.None,
        paint,
      );
    draw(result.pixels, null);
    if (result.glow) {
      for (const [sigma, alpha] of [
        [5, 0.55],
        [16, 0.6],
      ]) {
        const paint = new kit.Paint();
        paint.setImageFilter(kit.ImageFilter.MakeBlur(sigma, sigma, kit.TileMode.Decal, null));
        paint.setBlendMode(kit.BlendMode.Screen);
        paint.setAlphaf(alpha);
        draw(result.glow, paint);
      }
    }
    return surface;
  };

  const readPixels = (image) =>
    image.readPixels(0, 0, {
      width: image.width(),
      height: image.height(),
      alphaType: kit.AlphaType.Unpremul,
      colorType: kit.ColorType.RGBA_8888,
      colorSpace: kit.ColorSpace.SRGB,
    });

  /** Keeps only the pixels that differ from the still picture, and the ones next to them. */
  const keepChanges = (image, still) => {
    const [width, height] = [image.width(), image.height()];
    const [pixels, before] = [readPixels(image), readPixels(still)];
    const kept = new Uint8Array(pixels.length);
    for (let index = 0; index < width * height; index++) {
      const at = index * 4;
      const isChanged = [0, 1, 2, 3].some(
        (channel) => Math.abs(pixels[at + channel] - before[at + channel]) > 6,
      );
      if (!isChanged) continue;
      const [x, y] = [index % width, Math.floor(index / width)];
      for (let row = Math.max(y - 1, 0); row <= Math.min(y + 1, height - 1); row++) {
        const [from, to] = [Math.max(x - 1, 0), Math.min(x + 2, width)];
        const [start, end] = [(row * width + from) * 4, (row * width + to) * 4];
        kept.set(pixels.subarray(start, end), start);
      }
    }
    return toImage({ width, height }, kept);
  };

  /**
   * Draws an animation as a grid of frames. Each frame is built with its share of the cycle.
   * With a `still` model, frames only hold what changes, to lay over the picture of that model.
   */
  const drawSheet = ({ sheet: { columns, frames }, build, still, ...model }) => {
    let surface = null;
    const before = still && drawModel({ ...model, build: still }).makeImageSnapshot();
    for (let index = 0; index < frames; index++) {
      const frame = drawModel({ ...model, build: (target) => build(target, index / frames) });
      const [width, height] = [frame.width(), frame.height()];
      surface ??= kit.MakeSurface(width * columns, height * Math.ceil(frames / columns));
      const [x, y] = [(index % columns) * width, Math.floor(index / columns) * height];
      const picture = frame.makeImageSnapshot();
      surface.getCanvas().drawImage(before ? keepChanges(picture, before) : picture, x, y, null);
      frame.delete();
    }
    return surface;
  };

  const saveModel = (model) =>
    encode(model.sheet ? drawSheet(model) : drawModel(model), model.file);
  const renderPicture = (model) => drawModel(model).makeImageSnapshot();

  /** Fills a picture with the [red, green, blue] of every pixel. */
  const savePixels = (file, width, height, getColor) => {
    const pixels = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const at = (y * width + x) * 4;
        getColor(x, y).forEach((value, channel) => {
          pixels[at + channel] = Math.min(Math.max(value, 0), 255);
        });
        pixels[at + 3] = 255;
      }
    }
    const surface = kit.MakeSurface(width, height);
    surface.getCanvas().drawImage(toImage({ width, height }, pixels), 0, 0, null);
    encode(surface, file);
  };

  /** Reads a picture that was generated earlier. */
  const loadPicture = (file) =>
    kit.MakeImageFromEncoded(fs.readFileSync(path.join(ROOT, 'assets', file)));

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
      /** Draws a loaded picture `width` wide with its top left corner at x, y. */
      picture(image, x, y, width, { flip = false, alpha = 1 } = {}) {
        const paint = new kit.Paint();
        paint.setAlphaf(alpha);
        const height = (width * image.height()) / image.width();
        canvas.save();
        canvas.translate(flip ? x + width : x, y);
        if (flip) canvas.scale(-1, 1);
        canvas.drawImageRectOptions(
          image,
          kit.XYWHRect(0, 0, image.width(), image.height()),
          kit.XYWHRect(0, 0, width, height),
          kit.FilterMode.Linear,
          kit.MipmapMode.None,
          paint,
        );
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
    encode(surface, file);
  };

  return { save, saveModel, savePixels, loadPicture, renderPicture };
}

module.exports = { createKit, createRandom, INK };
