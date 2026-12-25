/**
 * Moves the parts of a walking model. `walk` is the share of a full cycle of two steps, from 0 to 1,
 * or null for a model that stands still. The right foot is in front at 0.
 */
const FULL_TURN = Math.PI * 2;

/** Where a foot is: on the ground it slides back under the body, then it swings to the front. */
function getStep(walk, side, { length, height }) {
  if (walk === null) return { z: side * 7, lift: 0, tilt: 0 };
  const phase = (walk + (side > 0 ? 0 : 0.5)) % 1;
  if (phase < 0.5) return { z: length * (1 - phase * 4), lift: 0, tilt: 0 };
  const swing = (phase - 0.5) * 2 * Math.PI;
  return {
    z: -length * Math.cos(swing),
    lift: height * Math.sin(swing),
    // The heel leaves the ground first and lands first.
    tilt: 24 * Math.sin(swing * 2),
  };
}

function turnAround(model, [x, y, z], turn, draw) {
  model.at({ x, y, z, ...turn }, () => model.at({ x: -x, y: -y, z: -z }, draw));
}

/** Lifts and tilts a foot that is drawn at `z`. */
function moveFoot(model, { z, lift, tilt }, draw) {
  if (!lift && !tilt) return draw();
  return model.at({ y: lift }, () => turnAround(model, [0, 4, z], { rx: tilt }, draw));
}

/** The body is lowest while both feet are on the ground. */
function getBob(walk, bob) {
  return walk === null ? 0 : (-bob / 2) * Math.cos(walk * FULL_TURN * 2);
}

/** The body bobs, turns its shoulders against the legs and leans over the standing foot. */
function sway(model, walk, { bob, twist = 0, roll = 0 }, draw) {
  if (walk === null) return draw();
  const angle = walk * FULL_TURN;
  return model.at(
    { y: getBob(walk, bob), ry: twist * Math.cos(angle), rz: -roll * Math.sin(angle) },
    draw,
  );
}

/** An arm swings around its shoulder, against the leg on the same side. */
function swingArm(model, walk, side, shoulder, angle, draw) {
  if (walk === null) return draw();
  const rx = side * angle * Math.cos(walk * FULL_TURN);
  return turnAround(model, shoulder, { rx }, draw);
}

module.exports = { FULL_TURN, getBob, getStep, moveFoot, sway, swingArm, turnAround };
