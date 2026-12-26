import type { AnimalSlug } from "../animalMotion";
import type { Bounds, Camera } from "../valley/motion";

// Coordinates in the 128-unit artwork. Include both orientations, space for
// animated ears and tails, and the standing pose of the two cubs. SVG getBBox()
// includes clipped stripes on the cat and the duck's submerged feet.
const silhouettes: Record<AnimalSlug, [halfWidth: number, top: number, ground: number]> = {
  dog:       [65, 0, 124],
  cat:       [64, -1, 123],
  duck:      [58, 0, 128 * .82],
  goose:     [64, 0, 104],
  cow:       [66, -1, 120],
  sheep:     [69, 0, 119],
  bird:      [73, 0, 114],
  rooster:   [65, -2, 121],
  pig:       [66, 2, 120],
  horse:     [65, 0, 120],
  frog:      [69, 9, 121],
  elephant:  [65, 2, 121],
  lion:      [66, -2, 120],
  rabbit:    [54, -4, 122],
  turtle:    [66, 21, 121],
  fish:      [63, 12, 114],
  monkey:    [66, 0, 120],
  bear:      [63, 2, 124],
  panda:     [64, 2, 124],
  butterfly: [65, 3, 112],
  bee:       [64, 1, 108],
};

export function zooBounds(slug: AnimalSlug): Bounds {
  const [reach, top, bottom] = silhouettes[slug];
  const below = slug === "frog" ? 19 : slug === "duck" || slug === "goose" ? 15 : 0;
  // Reserve space at the back of the scene for raised heads and jumps.
  const above = slug === "frog" ? .43 : slug === "rooster" ? .14 : slug === "monkey" ? .24
    : slug === "lion" || slug === "elephant" || slug === "goose" ? .1 : .045;
  return { left: (64 - reach) / 128, right: (64 + reach) / 128, top: top / 128,
    bottom: bottom / 128, above, below: below / 128, scale: slug === "bee" ? .75 : 1 };
}

export const zooCamera: Camera = {
  groundOffset: .105, skyCenter: .255, widthFraction: .26,
};

export const birdCamera: Camera = {
  ...zooCamera, skyCenter: .24, flightBottom: .68,
};
