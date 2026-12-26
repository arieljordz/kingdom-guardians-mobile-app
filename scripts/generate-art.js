/**
 * Draws the game's art, so the project owns all of it.
 * Run with: npm run generate:art [parts of file names]
 */
const { fork } = require('node:child_process');
const os = require('node:os');

const { createKit } = require('./art/kit');
const saveBackgrounds = require('./art/backgrounds');
const saveIcons = require('./art/icons');
const saveTextures = require('./art/textures');

const MODELS = ['towers', 'units', 'scenery', 'icons', 'effects'].flatMap((name) =>
  require(`./art/models/${name}`),
);
const MAX_ATTEMPTS = 3;

/** 3D models take seconds each, so every spare processor core renders one at a time. */
function renderModels(files) {
  // Walking frames take longest, so they start first.
  const isSheet = (file) => MODELS.some((model) => model.file === file && model.sheet);
  const sorted = [...files].sort((a, b) => Number(isSheet(b)) - Number(isSheet(a)));
  const queue = sorted.map((file) => ({ file, attempts: 0 }));
  const runWorker = () =>
    new Promise((resolve, reject) => {
      const worker = fork(__filename, ['--worker']);
      let job = null;
      const next = () => {
        job = queue.shift() ?? null;
        if (job) worker.send(job.file);
        else worker.disconnect();
      };
      worker.on('message', () => {
        console.log(job.file);
        next();
      });
      worker.on('error', reject);
      worker.on('exit', () => {
        if (!job) return resolve();
        // The drawing library sometimes crashes, so a lost picture is tried again.
        job.attempts++;
        if (job.attempts >= MAX_ATTEMPTS) return reject(new Error(`Could not draw ${job.file}`));
        queue.push(job);
        resolve(runWorker());
      });
      next();
    });
  const count = Math.min(Math.max(os.availableParallelism() - 1, 1), files.length);
  return Promise.all(Array.from({ length: count }, runWorker));
}

async function work() {
  const { saveModel } = await createKit();
  process.on('message', (file) => {
    saveModel(MODELS.find((model) => model.file === file));
    process.send('done');
  });
}

async function main() {
  const filters = process.argv.slice(2);
  const isWanted = (file) => filters.length === 0 || filters.some((part) => file.includes(part));
  await renderModels(MODELS.map(({ file }) => file).filter(isWanted));
  const allTools = await createKit();
  const only =
    (tool) =>
    (file, ...rest) =>
      isWanted(file) && tool(file, ...rest);
  const kit = { ...allTools, save: only(allTools.save), savePixels: only(allTools.savePixels) };
  saveIcons(kit);
  saveTextures(kit);
  // These show the models, so they come last.
  saveBackgrounds(kit);
}

(process.argv[2] === '--worker' ? work() : main()).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
