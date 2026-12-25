/**
 * Draws the game's art, so the project owns all of it.
 * Run with: npm run generate:art
 */
const { createKit } = require('./art/kit');
const saveBackgrounds = require('./art/backgrounds');
const saveIcons = require('./art/icons');
const saveScenery = require('./art/scenery');
const saveTowers = require('./art/towers');
const saveUnits = require('./art/units');

async function main() {
  const kit = await createKit();
  saveTowers(kit);
  saveUnits(kit);
  saveScenery(kit);
  saveIcons(kit);
  saveBackgrounds(kit);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
