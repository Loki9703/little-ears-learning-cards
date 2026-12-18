"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import type { RefObject } from "react";
import { catWalk, dogWalk } from "./animalMotion";

gsap.registerPlugin(useGSAP);

const GSAP_ANIMALS = new Set(["小狗", "小猫"]);

type Options = {
  name: string;
  isActive: boolean;
  motionCycle: number;
  motionVariant: number;
};

export function hasGsapAnimalTimeline(name: string) {
  return GSAP_ANIMALS.has(name);
}

// Props share the animal's action beats. The actor and its shadow are driven by
// AnimalIllustration's single clock, so two timelines never move the same body.
export function useGsapAnimalTimeline(sceneRef: RefObject<HTMLDivElement | null>, options: Options) {
  const { isActive, motionCycle, motionVariant, name } = options;

  useGSAP(() => {
    const root = sceneRef.current;
    if (!root || !isActive || !GSAP_ANIMALS.has(name)) return;
    const ball = root.querySelector<HTMLElement>(".dog-ball");
    const yarn = root.querySelector<HTMLElement>(".yarn-ball");
    const spool = yarn?.querySelector<HTMLElement>(".yarn-spool");
    const cushion = root.querySelector<HTMLElement>(".cat-cushion");
    const butterfly = root.querySelector<HTMLElement>(".cat-butterfly");
    const wings = Array.from(root.querySelectorAll<HTMLElement>(".cat-butterfly b"));
    const sparkles = Array.from(root.querySelectorAll<HTMLElement>(".motion-sparkles i"));
    const prints = Array.from(root.querySelectorAll<HTMLElement>(".paw-trail i"));
    const targets = [ball, yarn, spool, cushion, butterfly, ...wings, ...sparkles, ...prints].filter(Boolean);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        defaults: { overwrite: "auto" },
        onComplete: () => gsap.set(targets, { clearProps: "transform,transformOrigin,opacity,visibility" }),
      });
      if (ball && motionVariant === 1) {
        const { outward, across } = dogWalk;
        timeline.fromTo(ball, { "--ball-position": .92, rotation: -12 },
          { "--ball-position": -.94, rotation: -520, duration: outward.end - .62, ease: "sine.inOut" }, .42)
          .to(ball, { "--ball-position": .92, rotation: -12, duration: across.end - across.start, ease: "sine.inOut" }, across.start - .20)
          .to(ball, { y: -21, duration: .20, ease: "power2.out" }, across.end - .36)
          .to(ball, { y: 0, duration: .48, ease: "bounce.out" }, across.end - .16);
      }
      const { across, home } = catWalk;
      if (yarn && spool && motionVariant === 0) {
        // Start clear of the kitten, then roll up to the leading paw at the turn.
        const swat = across.start - .06;
        const returnSwat = home.start - .06;
        const roll = { duration: across.end - across.start - .20, ease: "power1.out" };
        const rollBack = { duration: home.end - home.start, ease: "power1.out" };
        const approach = { duration: .74, ease: "sine.inOut" };
        timeline.fromTo(yarn, { "--yarn-position": -.94, "--yarn-reach": -.18 },
          { "--yarn-reach": .26, ...approach }, swat - .88)
          .fromTo(spool, { rotation: 0 }, { rotation: 240, ...approach }, swat - .88)
          .to(yarn, { "--yarn-position": .85, "--yarn-reach": -.26, ...roll }, swat)
          .to(spool, { rotation: 600, ...roll }, swat)
          .to(yarn, { "--yarn-position": -.94, "--yarn-reach": -.18, ...rollBack }, returnSwat)
          .to(spool, { rotation: 0, ...rollBack }, returnSwat);
      }
      if (cushion && motionVariant === 1) {
        timeline.fromTo(cushion, { scaleX: 1, scaleY: 1 },
          { scaleX: 1.07, scaleY: .80, duration: .32, ease: "sine.inOut" }, across.end - .05)
          .to(cushion, { scaleX: 1, scaleY: 1, duration: .42, ease: "sine.out" }, across.end + .74);
      }
      if (butterfly && motionVariant === 2) {
        const approach = across.end - 1.47;
        timeline.fromTo(butterfly, { autoAlpha: 0, x: -30, y: 21, rotation: -8 },
          { autoAlpha: 1, x: -12, y: 8, rotation: 5, duration: .66, ease: "sine.out" }, approach)
          .to(butterfly, { x: 5, y: -5, rotation: -4, duration: .46, ease: "sine.inOut" }, across.end - .80)
          .to(butterfly, { autoAlpha: 0, x: 18, y: -24, duration: .64 }, across.end - .18);
        timeline.fromTo(wings, { scaleX: .3 },
          { scaleX: 1, duration: .11, repeat: 17, yoyo: true, ease: "sine.inOut" }, approach);
      }
      if (prints.length) {
        timeline.fromTo(prints, { autoAlpha: 0, scale: .4 },
          { autoAlpha: .62, scale: 1, duration: .28, stagger: .2, ease: "back.out(2)" }, 1.12)
          .to(prints, { autoAlpha: 0, duration: .45, stagger: .12 }, 2.2);
      }
      if (sparkles.length) {
        timeline.fromTo(sparkles, { autoAlpha: 0, scale: 0, y: 8 },
          { autoAlpha: 1, scale: 1, y: 0, duration: .24, stagger: .08, ease: "back.out(2)" }, 5.15)
          .to(sparkles, { autoAlpha: 0, scale: .35, y: -14, duration: .4, stagger: .07 }, 5.85);
      }
      return () => timeline.kill();
    });

    return () => media.revert();
  }, { scope: sceneRef, dependencies: [name, isActive, motionCycle, motionVariant], revertOnUpdate: true });
}
