import { outline } from "../petGait";

const torso = [
  95, 64, 104, 71, 116, 71,
  114, 94, 95, 109, 65, 109,
  38, 109, 19, 99, 19, 80,
];

// Trace the crown, nape, back, breast and throat as one outline. The crown
// follows the head joint at (34,21), while the breast stays on the water.
export function gooseOutline(rise = 0, pivot = 0) {
  const y = 21 - rise;
  const bend = 51 - rise * .35;
  const profile = [
    16, y,
    16, y-10, 23, y-17, 35, y-17,
    46, y-17, 53, y-10, 53, y+2,
    53, y+15, 44, bend-6, 46, bend+3,
    48, 65, 59, 64, 74, 64,
    ...torso,
    19, bend+12, 34, bend+1, 34, y+19,
    34, y+13, 16, y+17, 16, y,
  ];
  // The shared turn narrows the body by 30%. Keep the face round as
  // the bill swings towards the viewer and the neck straightens.
  const front = [
    38, y,
    38, y-10, 48, y-17, 64, y-17,
    80, y-17, 90, y-10, 90, y,
    90, y+13, 76, y+14, 76, y+19,
    76, bend+1, 87, 59, 96, 66,
    103, 71, 105, 77, 104, 82,
    102, 98, 86, 109, 64, 109,
    42, 109, 24, 99, 24, 82,
    24, 65, 52, bend+1, 52, y+19,
    52, y+14, 38, y+13, 38, y,
  ];
  return outline(profile, front, pivot);
}

// Keep the knob above the upper bill as the goose turns towards us.
const sideBill = [
  -12,2, -13,-2, -4.7,-5, 0,-10.5, -1,-14, 1,-17.6, 5.2,-17.6,
  9,-17.6, 11.4,-15.1, 10,-11.1, 9,-8, 8,-5, 12,-3, 8,2, -11,6, -12,2,
];
const frontBill = [
  -12,0, -12,-4, -3.6,-4, -3.6,-11, -3.6,-14, -3.6,-17.6, 0,-17.6,
  3.6,-17.6, 3.6,-14, 3.6,-11, 3.6,-4, 12,-4, 12,0, 12,4, -12,4, -12,0,
];

export const gooseBill = (pivot = 0) => outline(sideBill, frontBill, pivot);

export type GooseGesture = "drink" | "preen" | "butterfly";

// Each key starts with the head centre and pitch. The next 26 coordinates
// trace the crown and nape to the shoulder, the last 12 close the throat.
// Insert the same three body curves between them to keep the breast afloat.
const idle = [34, 21, 0,
  16, 21, 16, 11, 23, 4, 35, 4, 46, 4, 53, 11, 53, 23,
  53, 36, 44, 45, 46, 54, 48, 65, 59, 64, 74, 64,
  19, 63, 34, 52, 34, 40, 34, 34, 16, 38, 16, 21,
];
const lift = [28, 11, 26,
  10, 11, 10, 1, 17, -6, 29, -6, 40, -6, 47, 1, 47, 13,
  47, 26, 40, 40, 44, 51, 48, 65, 59, 64, 74, 64,
  19, 62, 31, 49, 29, 30, 29, 24, 10, 28, 10, 11,
];
const reach = [21, 15, 10,
  3, 15, 3, 5, 10, -2, 22, -2, 33, -2, 40, 5, 40, 17,
  40, 31, 38, 43, 45, 55, 50, 65, 59, 64, 74, 64,
  19, 63, 32, 53, 24, 35, 21, 29, 3, 32, 3, 15,
];
const bend = [4, 37, -24,
  -14, 37, -14, 27, -7, 20, 5, 20, 17, 20, 23, 27, 30, 36,
  36, 44, 39, 52, 46, 57, 52, 63, 58, 64, 74, 64,
  19, 71, 28, 57, 13, 53, 3, 54, -14, 54, -14, 37,
];
const sip = [-13, 77, -51,
  -31, 77, -31, 67, -24, 62, -14, 60, -6, 57, -1, 44, 15, 44,
  30, 44, 38, 54, 46, 59, 53, 64, 63, 64, 74, 64,
  19, 59, 7, 59, 5, 77, 4, 99, -31, 100, -31, 77,
];
const front = [39, 18, 0,
  21, 18, 21, 8, 28, 1, 40, 1, 51, 1, 58, 8, 58, 18,
  58, 31, 48, 31, 48, 44, 48, 63, 57, 64, 74, 64,
  19, 64, 32, 57, 32, 38, 32, 30, 21, 33, 21, 18,
];
const lookBack = [53, 19, 6,
  35, 19, 35, 9, 42, 2, 54, 2, 65, 2, 72, 9, 72, 19,
  72, 36, 55, 32, 53, 39, 51, 50, 48, 64, 74, 64,
  19, 59, 38, 47, 36, 34, 35, 26, 35, 26, 35, 19,
];
const preen = [60, 36, 43,
  39, 28, 45, 21, 51, 19, 60, 19, 71, 19, 79, 26, 79, 36,
  79, 53, 61, 58, 51, 49, 45, 44, 40, 64, 74, 64,
  19, 66, 21, 47, 31, 36, 34, 33, 36, 31, 39, 28,
];
const smooth = [72, 34, 36,
  50, 25, 55, 19, 62, 17, 72, 17, 83, 17, 91, 24, 91, 34,
  91, 51, 75, 56, 63, 48, 55, 42, 40, 64, 74, 64,
  19, 65, 24, 45, 34, 37, 40, 32, 45, 29, 50, 25,
];

function blend(a: number[], b: number[], t: number) {
  return a.map((v, i) => v + (b[i] - v) * t);
}

export function easeBetween(t: number, a: number, b: number) {
  const f = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
}

function pulse(t: number, a: number, b: number, c: number, d: number) {
  return easeBetween(t, a, b) * (1 - easeBetween(t, c, d));
}

// The bill reaches out before it turns down. Interpolate through the
// half-way key on a quadratic curve so the neck never stops mid-bend.
const control = bend.map((v, i) => 2 * v - (idle[i] + sip[i]) / 2);
function drinking(t: number) {
  const bow = pulse(t, .06, .368, .505, .822);
  const swallow = pulse(t, .68, .832, .871, .991);
  const dip = blend(blend(idle, control, bow), blend(control, sip, bow), bow);
  return {
    key: blend(dip, lift, swallow), turn: 0, stroke: bow, wing: -.045 * bow,
    mouth: .37 * pulse(t, .28, .368, .47, .56) + .23 * swallow,
    blink: pulse(t, .356, .39, .436, .475) + pulse(t, .793, .828, .854, .888),
  };
}

function preening(t: number) {
  const turn = pulse(t, .035, .245, .763, .968);
  const back = turn < .5 ? blend(idle, front, 2 * turn) : blend(front, lookBack, 2 * turn - 1);
  const lean = pulse(t, .21, .35, .695, .804);
  const stroke = pulse(t, .278, .375, .426, .504) + pulse(t, .501, .6, .675, .746);
  const along = pulse(t, .345, .45, .46, .56) + easeBetween(t, .568, .681);
  return {
    key: blend(back, blend(preen, smooth, along), .63 * lean + .37 * stroke),
    turn, stroke, wing: -.056 * lean - .037 * stroke,
    mouth: .17 * stroke * (1 + Math.sin(t * 91)),
    blink: pulse(t, .343, .38, .418, .455) + pulse(t, .581, .618, .665, .706),
  };
}

function watching(t: number) {
  const track = pulse(t, .049, .264, .817, .991);
  const tilt = pulse(t, .71, .84, .854, .973);
  const key = blend(blend(idle, reach, track), lift, tilt);
  key[2] += 5.2 * Math.sin(t * 12) * pulse(t, .03, .15, .34, .46) - 4 * pulse(t, .493, .552, .577, .64);
  return {
    key, turn: 0, stroke: 0, wing: -.035 * track - .055 * tilt, mouth: .26 * tilt,
    blink: pulse(t, .52, .558, .6, .637) + pulse(t, .86, .89, .9, .935),
  };
}

export function gooseFrame(action: GooseGesture, t: number) {
  const { key, ...pose } = action === "drink" ? drinking(t) : action === "preen" ? preening(t) : watching(t);
  const [x, y, angle] = key;
  const path = [...key.slice(3, 29), ...torso, ...key.slice(29)];
  const neck = `M${path[0]} ${path[1]}C${path.slice(2).join(" ")}Z`;
  return { ...pose, action, t, x, y, angle, neck };
}

export type GooseFrame = ReturnType<typeof gooseFrame>;

// Keep the drops and the butterfly attached to the same moving bill as the SVG.
export function billPoint(frame: GooseFrame, x: number, y: number) {
  const a = frame.angle * Math.PI / 180;
  const dx = frame.turn > .5 ? -x : x;
  return {
    x: frame.x + dx * Math.cos(a) - y * Math.sin(a),
    y: frame.y + y * Math.cos(a) + dx * Math.sin(a),
  };
}
