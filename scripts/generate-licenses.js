/**
 * Collects the licenses of the packages in the app, for the Credits screen.
 * Run after changing dependencies, with: npm run generate:licenses
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const { dependencies } = require('../package.json');

/** Development tools that are not part of release builds. */
const DEVELOPMENT_ONLY = new Set(['expo-dev-client']);

/** Expo packages without their own license file share the one in the main package. */
function readLicense(name) {
  for (const source of [name, name.startsWith('expo-') ? 'expo' : name]) {
    const folder = path.join(ROOT, 'node_modules', source);
    const file = fs.readdirSync(folder).find((entry) => /^licen[cs]e(\.|$)/i.test(entry));
    if (!file) continue;
    // Font packages keep the license of the font itself in a second file.
    return [file, 'LICENSE_FONT']
      .map((entry) => path.join(folder, entry))
      .filter((entry) => fs.existsSync(entry))
      .map((entry) => fs.readFileSync(entry, 'utf8').replace(/\r\n/g, '\n').trim())
      .join('\n\n');
  }
  return null;
}

const byText = new Map();
for (const name of Object.keys(dependencies).filter((item) => !DEVELOPMENT_ONLY.has(item))) {
  const { license } = require(path.join(ROOT, 'node_modules', name, 'package.json'));
  const text = readLicense(name) ?? `${license} license. See the ${name} package for details.`;
  byText.set(text, [...(byText.get(text) ?? []), name]);
}

const licenses = Array.from(byText, ([text, packages]) => ({ packages, text }));
const target = path.join(ROOT, 'assets', 'licenses.json');
fs.writeFileSync(target, `${JSON.stringify(licenses, null, 2)}\n`);
