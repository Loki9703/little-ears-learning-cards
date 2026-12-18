import type { View } from "../valley/motion";
import { duckDive, type DuckStep } from "./duckDive";
import { drawPondWater } from "./effects";
import { bindZooFigure } from "./figure";
import { createFlock } from "./pond";
import { bloom, lily, oval, place } from "./paint";

export function bindDuckPond(root: HTMLElement, view: View) {
  const flock = createFlock(view);
  const swimmers = Array.from(root.querySelectorAll<HTMLElement>(".valley-actor"), actor => {
    const svg = actor.querySelector("svg")!;
    const figure = bindZooFigure(svg, "duck");
    const fish = svg.querySelector<SVGGElement>("[data-duck-fish]")!;
    const tail = fish.querySelector<SVGGElement>("[data-fish-tail]")!;
    actor.classList.add("is-loaded");
    return { actor, figure, svg, fish, tail };
  });

  function sizeFigures() {
    for (const { actor, figure } of swimmers) {
      const { left, right, top, bottom } = figure.bounds;
      actor.style.width = (right - left) * flock.size + "px";
      actor.style.height = (bottom - top) * flock.size + "px";
      actor.style.setProperty("--art-size", flock.size + "px");
      actor.style.setProperty("--art-x", -left * flock.size + "px");
      actor.style.setProperty("--art-y", -top * flock.size + "px");
    }
  }
  sizeFigures();

  return {
    flock,
    hit(x: number, y: number) {
      const p = flock.lotus;
      return Math.hypot(x - p.x, y - p.y) <= Math.max(25, p.radius * 1.22);
    },
    resize(next: View) {
      view = next;
      flock.resize(next);
      sizeFigures();
    },
    draw(brush: CanvasRenderingContext2D, time: number, sound?: number, back = brush) {
      const size = flock.size;
      swimmers.forEach(({ actor, figure, svg, fish, tail }, i) => {
        const { x, y, direction, phase, speed } = flock.ducks[i];
        const dive = duckDive(flock.dive(i));
        const step: DuckStep = {
          point: { x: x / view.width, depth: y / view.height, direction },
          progress: 0, action: flock.action(i), phase, walking: speed, stride: 0, dive,
        };
        const localTime = time ? time + i * 1.37 : 0;
        const sample = figure.draw(localTime, step, step.point, { cx: x, base: y, size }, sound);
        const left = x - (.5 - figure.bounds.left) * size;
        const waterline = y - sample.lift * size;
        const top = waterline - figure.bounds.bottom * size;
        actor.style.transform = `translate3d(${left}px,${top}px,0) rotate(${sample.angle}rad)`;
        const reach = flock.forage(i);
        if (reach > 0) {
          svg.removeAttribute("data-diving");
          fish.style.display = "none";
          svg.style.transform = `translate(${-direction * reach * 5}%, ${reach * 19}%) rotate(${direction * reach * 54}deg)`;
          place(brush, x + direction * size * .36, waterline, size / 128, () => {
            brush.globalAlpha = Math.min(1, reach * 4);
            for (const f of [-1, 0, 1]) oval(brush, f * 5, -4, 3, 10, f ? "#4aae75" : "#98db73", f * .6);
          });
        } else if (dive) {
          const side = -direction;
          svg.toggleAttribute("data-diving", dive.tip > 0);
          svg.style.transform = `translate(${side * dive.tip * 9}%, ${dive.sink / 128 * 100}%) rotate(${-side * dive.angle}deg)`;
          const catchFish = dive.fish;
          fish.style.display = catchFish ? "inline" : "none";
          if (catchFish) {
            fish.setAttribute("transform", `scale(${side} 1) translate(${catchFish.x} ${catchFish.y}) rotate(${catchFish.angle}) scale(${catchFish.facing} 1)`);
            tail.setAttribute("transform", `translate(12 0) rotate(${dive.wriggle * 18})`);
          }
        } else if (svg.style.transform) {
          svg.style.transform = "";
          svg.removeAttribute("data-diving");
          fish.style.display = "none";
        }
        drawPondWater(brush, x, waterline, size, localTime, step);
      });
      const { x, y, radius } = flock.lotus;
      lily(back, x, y + radius * .5, radius * 1.52);
      bloom(back, x, y + Math.sin(time * 2) * 1.5, radius * .5, "#ff9cb5");
    },
  };
}
