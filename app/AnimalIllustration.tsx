"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animalMouths, animalPose, animalProfiles, animalRigs, CAT_POUNCE_HEIGHT } from "./animalMotion";
import { createDinosaurRenderer } from "./dinosaurRenderer";
import { createDogAnimator } from "./DogIllustration";
import { createCatAnimator } from "./CatIllustration";

type Props = {
  name: string;
  isActive: boolean;
  playKey: number;
  variant: number;
  children: ReactNode;
};

export default function AnimalIllustration({ name, isActive, playKey, variant, children }: Props) {
  const actorRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playbackRef = useRef({ isActive, playKey, variant });
  const [ready, setReady] = useState(false);
  const profile = animalProfiles[name];
  const rig = profile && animalRigs[profile.slug];

  useEffect(() => {
    playbackRef.current = { isActive, playKey, variant };
  }, [isActive, playKey, variant]);

  useEffect(() => {
    const actor = actorRef.current;
    if (!actor || !profile) return;
    const canvas = canvasRef.current;
    const scene = actor.closest(".flat-scene");
    const shadow = scene?.querySelector<HTMLElement>(".flat-shadow");
    const pet = actor.querySelector<SVGSVGElement>(".dog-illustration, .cat-illustration");
    const drawPet = pet && (profile.slug === "cat" ? createCatAnimator(pet) : createDogAnimator(pet));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const artwork = new Image();
    let renderer: ReturnType<typeof createDinosaurRenderer> = null;
    let disposed = false;
    let visible = true;
    let frame = 0;
    let lastFrame = 0;
    let time = 0;
    let activity = 0;
    let actionAge = 0;
    let horizontalRange = 0;
    let verticalRange = 0;
    let liftScale = 0;
    let artworkSize = 1;
    let stride = .46;
    let start = { x: 0, depth: 0 };
    let lastPlayKey = playbackRef.current.playKey;
    const pose = animalPose(profile, 0, 0, playbackRef.current.variant, 0);
    setReady(false);

    const resetPosition = () => {
      drawPet?.(animalPose(profile, 0, 0, 0, 0), 0, 0, 0, stride);
      actor.style.removeProperty("transform");
      shadow?.style.removeProperty("transform");
      shadow?.style.removeProperty("opacity");
      scene?.classList.remove("has-animal-motion");
    };
    const draw = () => {
      renderer?.draw(pose);
      const x = pose.travelX * horizontalRange;
      const groundY = pose.groundY * verticalRange;
      const position = `translate3d(${x}px, ${groundY + pose.travelY * liftScale}px, 0)`;
      // The articulated pets turn their head, spine and paws within the drawing.
      actor.style.transform = drawPet ? position
        : `${position} rotateY(${pose.turn * 180}deg) rotate(${pose.lean * 180 / Math.PI}deg) scale(${pose.scaleX}, ${pose.scaleY})`;
      if (shadow) {
        const height = Math.max(0, -pose.travelY);
        shadow.style.transform = `translate(${x}px, ${groundY}px) scaleX(${Math.max(.5, 1 - height * 2.5)})`;
        shadow.style.opacity = String(Math.max(.25, .65 - height * 2));
      }
    };
    const resize = () => {
      const size = actor.clientWidth;
      artworkSize = Math.max(1, size);
      horizontalRange = size;
      liftScale = size;
      if (drawPet && scene) {
        // A lowered nose swings past the square artwork's edge during a sniff.
        horizontalRange = Math.max(0, (scene.clientWidth - size) / 2 - size * .18);
        stride = Math.max(.19, Math.min(.52, horizontalRange / artworkSize * .44));
        const clearance = Math.max(0, (scene.clientHeight - size) / 2 - 4);
        // Keep the path across the grass shallow even on tall, narrow cards.
        verticalRange = Math.min(clearance, horizontalRange * .28);
        liftScale = Math.min(size, profile.slug === "cat" ? clearance / CAT_POUNCE_HEIGHT : clearance * 2);
      }
      if (!canvas) return;
      const pixels = Math.max(1, Math.round(size * Math.min(window.devicePixelRatio || 1, 2)));
      if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
    };
    const animate = (now: number) => {
      frame = 0;
      if (disposed || document.hidden || !visible) return;
      if (reducedMotion.matches) {
        syncPlayback();
        return;
      }
      const frameInterval = drawPet && playbackRef.current.isActive ? 1000 / 60 - 1 : 1000 / 30;
      if (lastFrame && now - lastFrame < frameInterval) {
        frame = requestAnimationFrame(animate);
        return;
      }
      const delta = lastFrame ? Math.min((now - lastFrame) / 1000, .08) : 0;
      lastFrame = now;
      time += delta;
      const playback = playbackRef.current;
      if (lastPlayKey !== playback.playKey) {
        lastPlayKey = playback.playKey;
        if (drawPet) start = { x: pose.travelX, depth: pose.groundY };
        actionAge = 0;
      }
      actionAge += delta;
      activity += ((playback.isActive ? 1 : 0) - activity) * Math.min(1, delta * 7);
      const target = animalPose(profile, time, activity, playback.variant, actionAge, start);
      if (drawPet && !playback.isActive) {
        // An interrupted walk settles where the paws are planted.
        target.travelX = pose.travelX;
        target.groundY = pose.groundY;
      }
      const blend = Math.min(1, delta * 18);
      const lastX = pose.travelX;
      const lastDepth = pose.groundY;
      for (const key of Object.keys(target) as (keyof typeof target)[]) {
        pose[key] += (target[key] - pose[key]) * blend;
      }
      drawPet?.(pose, Math.abs(pose.travelX - lastX) * horizontalRange / artworkSize,
        (pose.groundY - lastDepth) * verticalRange / artworkSize, delta, stride);
      draw();
      frame = requestAnimationFrame(animate);
    };
    const syncPlayback = () => {
      if (disposed) return;
      cancelAnimationFrame(frame);
      lastFrame = 0;
      if (reducedMotion.matches) {
        setReady(false);
        resetPosition();
      } else if (visible && !document.hidden) {
        scene?.classList.add("has-animal-motion");
        setReady(Boolean(renderer));
        draw();
        frame = requestAnimationFrame(animate);
      }
    };
    const initialize = () => {
      if (disposed || !canvas || !rig || !artwork.naturalWidth) return;
      renderer?.destroy();
      resize();
      renderer = createDinosaurRenderer(canvas, artwork, rig, animalMouths[profile.slug]);
      syncPlayback();
    };
    const contextLost = (event: Event) => {
      event.preventDefault();
      renderer?.destroy();
      renderer = null;
      setReady(false);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(actor);
    if (drawPet && scene) resizeObserver.observe(scene);
    resize();
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    intersectionObserver.observe(actor);
    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", syncPlayback);
    canvas?.addEventListener("webglcontextlost", contextLost);
    canvas?.addEventListener("webglcontextrestored", initialize);
    if (rig) {
      artwork.onload = initialize;
      artwork.src = `/illustrations/${profile.slug}.svg`;
    }
    syncPlayback();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      reducedMotion.removeEventListener("change", syncPlayback);
      canvas?.removeEventListener("webglcontextlost", contextLost);
      canvas?.removeEventListener("webglcontextrestored", initialize);
      artwork.onload = null;
      renderer?.destroy();
      resetPosition();
    };
  }, [profile, rig]);

  return (
    <span ref={actorRef} className={`animal-actor${rig ? " animal-puppet" : ""}${ready ? " is-ready" : ""}`} aria-hidden="true">
      <span className="animal-artwork">{children}</span>
      {rig && <canvas className="animal-puppet-canvas" ref={canvasRef} />}
    </span>
  );
}
