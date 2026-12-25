/** Import this first in tests that draw. It replaces the native Skia with the web version of it. */
let mockSkia = null;

jest.mock(
  '@shopify/react-native-skia',
  () =>
    // Skia loads after the imports, so everything is looked up when it is used.
    new Proxy({}, { get: (_, name) => (name === '__esModule' ? true : mockSkia?.[name]) }),
);

beforeAll(async () => {
  const canvasKit = await require('canvaskit-wasm/bin/full/canvaskit')();
  mockSkia = require('@shopify/react-native-skia/lib/commonjs/mock').Mock(canvasKit);
});
