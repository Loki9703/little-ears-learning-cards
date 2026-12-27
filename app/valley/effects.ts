import { dinosaurMouths, dinosaurRigs, type DinosaurSlug } from "../dinosaurMotion";
import { clamp, type Bounds, type Step, type project, type valleyPose } from "./motion";

type Context = CanvasRenderingContext2D;
type Box = ReturnType<typeof project>;

function ellipse(ctx: Context, x: number, y: number, rx: number, ry: number, color: string, angle = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
  ctx.fill();
}

function leaf(ctx: Context, x: number, y: number, angle: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.fillStyle = "#428044";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(.3, -.48, 1, 0);
  ctx.quadraticCurveTo(.43, .5, 0, 0);
  ctx.fill();
  ctx.fillStyle = "#b2d654";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(.27, -.52, 1, 0);
  ctx.fill();
  ctx.restore();
}

function burst(ctx: Context, x: number, y: number, t: number, water = false) {
  if (t <= 0 || t >= 1) return;
  ctx.save();
  ctx.globalAlpha *= 1 - t;
  for (let i = 0; i < 11; i++) {
    const h = (.1 + .11 * Math.sin(i * 18) ** 2) * (water ? 1.18 : .43);
    const radius = water ? .008 : .012 + t * .018;
    ellipse(ctx, x + (i - 5) * .034 * t, y - h * 4 * t * (1 - t), radius, radius * (water ? 2.1 : .78),
      water ? (i % 2 ? "#55cde7" : "#e0ffff") : "#ffe7ae", (i - 5) * .19);
  }
  ctx.restore();
}

function glint(ctx: Context, x: number, y: number, size: number) {
  ctx.fillStyle = "#fff6a0";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = size * (i % 2 ? .33 : 1);
    ctx.lineTo(x + r * Math.cos(i * Math.PI / 4), y + r * Math.sin(i * Math.PI / 4));
  }
  ctx.fill();
}

type Pose = ReturnType<typeof valleyPose>["pose"];

// The renderer rotates the drawing about the neck with a soft falloff.
function headPoint(slug: DinosaurSlug, pose: Pose, x: number, y: number) {
  const { head: [hx, hy, rx, ry], neck: [nx, ny] } = dinosaurRigs[slug];
  const weight = Math.exp(-2 * (((x - hx) / rx) ** 2 + ((y - hy) / ry) ** 2));
  const a = pose.head * weight, dx = x - nx, dy = y - ny - pose.headLift * weight;
  return { x: nx + dx * Math.cos(a) - dy * Math.sin(a), y: ny + dx * Math.sin(a) + dy * Math.cos(a) };
}

function foliage(ctx: Context, slug: DinosaurSlug, t: number, pose: Pose, bottom: number) {
  const [lipX, lipY] = dinosaurMouths[slug].line;
  const lip = headPoint(slug, pose, lipX, lipY);
  const picking = slug === "iguanodon", claw = slug === "therizinosaurus";
  const high = slug === "brachiosaurus";
  const root = high ? -.18 : -.11;
  const x = claw ? .15 + pose.accent * .32 : picking ? .185 : high ? .008 : -.012;
  const y = claw ? .69 : picking ? .625 : high ? .11 : .41;
  // Only the top bends. The stalk stays rooted when a leaf is plucked.
  ellipse(ctx, root, bottom, .106, .017, "#573d2938");
  ctx.strokeStyle = high ? "#895336" : "#57813c";
  ctx.lineWidth = high ? .029 : .016;
  ctx.beginPath();
  ctx.moveTo(root, bottom);
  ctx.quadraticCurveTo(root - .04, y, x, y);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const k = (i + 1) / 9;
    leaf(ctx, x * (1 - k) ** 2 + (root - .04) * 2 * k * (1 - k) + root * k * k, y + (bottom - y) * k * k,
      (i % 2 ? 3.45 : 1.2) - k * 1.18, .108 + .018 * Math.sin(i));
  }
  if (picking) {
    const v = clamp((t - .43) / .28), take = v * v * (3 - 2 * v);
    leaf(ctx, x + (lip.x - x) * take - .075 * Math.sin(Math.PI * take), y + (lip.y - y) * take,
      3.6 + take, .112 * (1 - clamp((t - .72) / .12)));
  } else if (claw) {
    for (const start of [.32, .53, .69]) {
      const f = (t - start) / .3;
      if (f > 0 && f < 1) leaf(ctx, .15 - .16 * f, y + (bottom - y) * f * f, 3 + f * 4, .075 * (1 - f));
    }
  } else {
    // The frond reaches the beak only when the head dips or the neck extends.
    const bite = high ? clamp((t - .15) * 6) : clamp((t - .12) * 9);
    leaf(ctx, x, y, Math.atan2(lip.y - y, lip.x - x), (.05 + .046 * bite) * (1 - .48 * pose.mouth));
  }
}
export function drawEffects(ctx: Context, slug: DinosaurSlug, step: Step, box: Box, bounds: Bounds,
  transform: { mirror: number; angle: number; lift: number }, pose: ReturnType<typeof valleyPose>["pose"], obstacle?: Box) {
  const { action: t, phase, walking } = step;
  const { size, cx, base } = box;
  const rig = dinosaurRigs[slug];
  const bottom = (bounds.bottom - .04) / .92;
  if (obstacle) {
    ctx.save();
    ctx.translate(obstacle.cx, obstacle.base);
    ctx.scale(obstacle.size, obstacle.size);
    ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 8);
    ellipse(ctx, 0, 0, .097, .017, "#623c274d");
    ellipse(ctx, 0, -.032, .078, .042, "#8a6846");
    ellipse(ctx, -.013, -.054, .052, .021, "#c6a270");
    ctx.restore();
  }
  ctx.save();
  const planted = ["brachiosaurus", "iguanodon", "therizinosaurus", "hadrosaurus"].includes(slug);
  ctx.translate(cx, base - (planted ? 0 : transform.lift));
  if (!planted) ctx.rotate(transform.angle);
  ctx.scale(transform.mirror * size, size);
  ctx.translate(.04 - (bounds.left + bounds.right) / 2, .04 - bounds.bottom);
  ctx.scale(.92, .92);
  ctx.lineCap = "round";
  if (walking && rig.kind !== "winged" && slug !== "spinosaurus" && transform.lift < size * .04) {
    ctx.globalAlpha = .69 * walking;
    burst(ctx, rig.feet[phase % 1 < .5 ? 0 : 2], bottom, phase * 2 % 1);
  }
  if (t > 0) {
    ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 8);
    if (planted) {
      foliage(ctx, slug, t, pose, bottom);
    } else if (slug === "pachycephalosaurus") {
      const crown = headPoint(slug, pose, .155, (bounds.top - .04) / .92);
      const f = t < .69 ? clamp((t - .32) / .37) : clamp((t - .69) / .31);
      const jump = t < .32 ? 1 - (t / .32) ** 2 : 4 * f * (1 - f);
      const x = crown.x + .04 * jump * (t < .69 ? 1 : -1);
      const y = crown.y - .039 - .13 * jump;
      ellipse(ctx, x, y, .044, .04, "#db5936");
      ellipse(ctx, x - .011, y - .012, .027, .022, "#ff9741");
      ellipse(ctx, x - .02, y - .018, .009, .006, "#ffebba");
      leaf(ctx, x, y - .035, -.42, .057);
    } else if (slug === "parasaurolophus") {
      for (let i = 0; i < 3; i++) {
        const p = (2.6 * t + i / 3) % 1;
        ctx.strokeStyle = "rgba(255,247,174," + (1 - p) + ")";
        ctx.lineWidth = .01;
        ctx.beginPath();
        ctx.arc(.078, .28 - pose.headLift, .042 + .125 * p, 2.39, 3.91);
        ctx.stroke();
      }
    } else if (slug === "spinosaurus") {
      // The first ripple marks arrival. The next two follow the lifted foot.
      for (const f of [.39, .56, .8]) {
        const p = (t - f) * 4.2;
        burst(ctx, rig.feet[0], bottom, p, true);
        if (p > 0 && p < 1) {
          ctx.strokeStyle = "rgba(228,255,255," + (1 - p) + ")";
          ctx.lineWidth = .007;
          ctx.beginPath();
          ctx.ellipse(rig.feet[0], bottom, .25 * p, .055 * p, 0, 0, 2 * Math.PI);
          ctx.stroke();
        }
      }
    } else if (slug === "brontosaurus") {
      burst(ctx, rig.feet[0], bottom, (t - .38) * 4);
      burst(ctx, rig.feet[2], bottom, (t - .77) * 4.5);
    } else if (slug === "ankylosaurus") {
      burst(ctx, .92, .64, (t - .63) * 3);
    } else if (slug === "stegosaurus" || slug === "diplodocus") {
      const y = slug === "stegosaurus" ? .63 : .45;
      for (let i = 0; i < 5; i++) {
        const a = t * 8 + 1.26 * i;
        const u = .934 + .09 * Math.cos(a), v = y + .1 * Math.sin(a);
        if (slug === "stegosaurus") leaf(ctx, u, v, a, .06);
        else glint(ctx, u, v, .013 + .009 * Math.sin(a));
      }
    } else if (slug === "dilophosaurus" || slug === "carnotaurus") {
      for (let i = 0; i < 3; i++) glint(ctx, .032 + .116 * i, .044 + .021 * Math.sin(i * 5 + t * 9), .013 + .012 * Math.sin(t * 15 + i * 3));
    } else if (slug === "allosaurus" || slug === "velociraptor" || slug === "triceratops") {
      burst(ctx, .49, bottom, (t - .74) * 4);
    }
  }
  ctx.restore();
}
