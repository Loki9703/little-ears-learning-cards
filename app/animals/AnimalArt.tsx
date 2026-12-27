import type { ComponentType } from "react";
import type { AnimalSlug } from "../animalMotion";
import { Bird, Duck, Rooster } from "./Birds";
import { Goose } from "./Goose";
import { Cow, Horse, Pig, Sheep } from "./Farm";
import { Bear, Panda } from "./Cubs";
import { Monkey, Rabbit } from "./Forest";
import { Bee, Butterfly } from "./Insects";
import { Fish, Frog, Turtle } from "./Pond";
import { Elephant, Lion } from "./Savanna";

type Species = Exclude<AnimalSlug, "dog" | "cat">;

// For three-quarter views, bring the head towards the centre as the animal
// turns. Animals looking straight at the reader stay facing the reader.
const drawings: Record<Species, { Art: ComponentType; view?: "quarter" | "side" }> = {
  duck: { Art: Duck, view: "quarter" },
  goose: { Art: Goose, view: "side" },
  cow: { Art: Cow, view: "quarter" },
  sheep: { Art: Sheep, view: "quarter" },
  bird: { Art: Bird },
  rooster: { Art: Rooster, view: "side" },
  pig: { Art: Pig, view: "quarter" },
  horse: { Art: Horse, view: "side" },
  frog: { Art: Frog },
  elephant: { Art: Elephant, view: "quarter" },
  lion: { Art: Lion, view: "quarter" },
  rabbit: { Art: Rabbit },
  turtle: { Art: Turtle, view: "side" },
  fish: { Art: Fish, view: "side" },
  monkey: { Art: Monkey, view: "quarter" },
  bear: { Art: Bear },
  panda: { Art: Panda },
  butterfly: { Art: Butterfly },
  bee: { Art: Bee, view: "quarter" },
};

export default function AnimalArt({ slug }: { slug: Species }) {
  const { Art, view } = drawings[slug];
  return (
    <svg className="flat-illustration animal-figure" viewBox="0 0 128 128" aria-hidden="true" data-species={slug}>
      <g data-view={view}><Art /></g>
    </svg>
  );
}
