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

function foliage(ctx: Context, slug: DinosaurSlug, t: number, jaw: number, headLift: number) {
  const [lipX, lipY] = dinosaurMouths[slug].line;
  const picking = slug === "iguanodon", claw = slug === "therizinosaurus";
  const high = slug === "brachiosaurus";
  const x = claw ? .064 : picking ? .085 : lipX;
  const y = claw ? .55 : picking ? .65 - .31 * clamp((t - .4) * 3.4) : lipY + (high ? -.012 : .069) - headLift;
  const flex = Math.sin(t * Math.PI * (claw ? 5 : 3)) * (claw ? .066 : .014);
  ctx.strokeStyle = "#795133";
  ctx.lineWidth = .011;
  ctx.beginPath();
  ctx.moveTo(x - .33, y + (high ? -.036 : .23));
  ctx.quadraticCurveTo(x - .1, y + (high ? -.076 : .14), x + flex, y);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    leaf(ctx, x + flex - i * .021, y + i * (high ? -.008 : .019), i % 2 ? 3.65 : 1.7, .09 + .022 * Math.sin(i));
  }
  leaf(ctx, x + flex, y, .2, .078 * (1 - jaw * .7));
  for (let i = 0; i < 3; i++) {
    const f = (t - .32 - i * .13) * 2.8;
    if (f > 0 && f < 1) leaf(ctx, x + .075 * Math.sin(f * 5 + i), y + .23 * f, f * 5, .068 * (1 - f));
  }
}

// Props use the same coordinates as the original drawing, so a mirrored or
// receding dinosaur carries its fruit, leaves and splashes with it.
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
  ctx.translate(cx, base - transform.lift);
  ctx.rotate(transform.angle);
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
    if (["brachiosaurus", "iguanodon", "therizinosaurus", "hadrosaurus"].includes(slug)) {
      foliage(ctx, slug, t, pose.mouth, pose.headLift);
    } else if (slug === "pachycephalosaurus") {
      const jump = t < .32 ? 1 - t / .32 : t < .69 ? Math.sin((t - .32) * Math.PI / .37) : Math.sin((t - .69) * Math.PI / .41);
      const x = .128 + .048 * Math.sin((t - .3) * 5);
      const y = -.018 - Math.min(.135, Math.max(0, (box.top - 12) / size - .095)) * jump;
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
      ctx.globalAlpha *= clamp((t - .21) * 6);
      ellipse(ctx, .46, bottom, .41, .038, "#46bbc9a6");
      for (const f of [.36, .55, .76]) {
        const p = (t - f) * 4.2;
        burst(ctx, .38, bottom, p, true);
        if (p > 0 && p < 1) {
          ctx.strokeStyle = "rgba(228,255,255," + (1 - p) + ")";
          ctx.lineWidth = .007;
          ctx.beginPath();
          ctx.ellipse(.4, bottom, .25 * p, .055 * p, 0, 0, 2 * Math.PI);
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
