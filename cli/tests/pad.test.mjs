// The pad mapping: a made-up standard pad, with no page and no browser.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEAD, LOOK, pollPad, readPad } from '../web/pad.js';

const buttons = (down = []) => Array.from({ length: 17 }, (_, i) => ({ pressed: down.includes(i), value: down.includes(i) ? 1 : 0 }));
const pad = (more = {}) => ({ mapping: 'standard', axes: [0, 0, 0, 0], buttons: buttons(), ...more });

test('a pad press sets the matching codes, and a stick inside the dead zone does nothing', () => {
  const south = readPad(pad({ buttons: buttons([0]) }));
  assert.ok(south.codes.has('Pad0') && south.codes.has('Space'));
  const still = readPad(pad({ axes: [DEAD / 2, -DEAD / 2, 0, 0] }));
  assert.deepEqual(still.sticks, [0, 0, 0, 0]);
  assert.equal(still.codes.size, 0);
  assert.equal(readPad({ mapping: '', axes: [1, 0, 0, 0], buttons: buttons() }), null);
  assert.equal(readPad(null), null);
});

test('a stick past the dead zone sets the movement keys, and the right stick turns the look', () => {
  const left = readPad(pad({ axes: [-1, 0, 1, 1] }));
  assert.ok(left.codes.has('KeyA') && left.codes.has('ArrowLeft'));
  assert.equal(left.sticks[0], -1);
  assert.deepEqual(left.look, [LOOK, -LOOK]);
  const up = readPad(pad({ buttons: buttons([12]) }));
  assert.ok(up.codes.has('KeyW') && up.codes.has('ArrowUp'));
});

test('the first standard pad is the one that counts', () => {
  const one = pollPad([null, { mapping: '' }, pad({ buttons: buttons([9]) })]);
  assert.ok(one.codes.has('Pad9') && one.codes.has('Enter') && one.codes.has('Escape'));
  assert.equal(pollPad([]), null);
});
