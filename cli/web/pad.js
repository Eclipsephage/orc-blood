// The first standard gamepad: buttons and stick directions become the same codes as keys, and the sticks themselves
// are kept for a game that asks for them. Nothing here talks to the page, so a test can hand it a made-up pad.

/** Below this, a stick is treated as centred. */
export const DEAD = 0.25;
/** Radians the view turns in one step when the right stick is fully to the side. */
export const LOOK = 0.045;
/** A trigger counts as pressed from this far down. */
export const TRIGGER = 0.5;
/** How many standard buttons a game may name, as `Pad0` to `Pad11`. */
export const PADS = 12;
/** Those names, for the page to know a pad press from a stray key. */
export const PAD_NAMES = Array.from({ length: PADS }, (_, i) => `Pad${i}`);

/** Standard button numbers, and the key or mouse code each one also counts as. */
const BUTTONS = [
  ['Pad0', 'Space'],
  ['Pad1'],
  ['Pad2', 'Mouse0'],
  ['Pad3', 'Mouse2'],
  ['Pad4'],
  ['Pad5'],
  ['Pad6'],
  ['Pad7'],
  ['Pad8'],
  ['Pad9', 'Enter', 'Escape'],
  ['Pad10'],
  ['Pad11'],
];

const axis = (v) => (Math.abs(v) < DEAD ? 0 : Math.max(-1, Math.min(1, v)));
const down = (b) => !!b && (b.pressed || b.value >= TRIGGER);

/** One pad, or null. `codes` are what is held now; `sticks` are left x, left y, right x, right y, from -1 to 1, y down. */
export function readPad(pad) {
  if (!pad || pad.mapping !== 'standard') return null;
  const codes = new Set(), sticks = [axis(pad.axes[0] ?? 0), axis(pad.axes[1] ?? 0), axis(pad.axes[2] ?? 0), axis(pad.axes[3] ?? 0)];
  BUTTONS.forEach((names, i) => { if (down(pad.buttons[i])) for (const name of names) codes.add(name); });
  // The D-pad and the left stick both count as the movement keys a game already binds.
  if (down(pad.buttons[14]) || sticks[0] < 0) { codes.add('KeyA'); codes.add('ArrowLeft'); }
  if (down(pad.buttons[15]) || sticks[0] > 0) { codes.add('KeyD'); codes.add('ArrowRight'); }
  if (down(pad.buttons[12]) || sticks[1] < 0) { codes.add('KeyW'); codes.add('ArrowUp'); }
  if (down(pad.buttons[13]) || sticks[1] > 0) { codes.add('KeyS'); codes.add('ArrowDown'); }
  return { codes, sticks, look: [sticks[2] * LOOK, -sticks[3] * LOOK] };
}

/** The first connected standard pad, read now. Null when there is none. */
export function pollPad(pads = globalThis.navigator?.getGamepads?.() ?? []) {
  for (const pad of pads) { const one = readPad(pad); if (one) return one; }
  return null;
}
