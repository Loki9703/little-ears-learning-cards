"use client";

import type { ReactNode } from "react";
import { animalProfiles, type AnimalSlug } from "../animalMotion";
import AnimalArt from "../animals/AnimalArt";
import CatIllustration from "../CatIllustration";
import DogIllustration from "../DogIllustration";
import { Explorer, type ExplorerProps } from "../valley/Explorer";
import { zooActs } from "./motion";
import "./zoo.css";

export function Animal({ slug }: { slug: AnimalSlug }) {
  if (slug === "dog") return <DogIllustration />;
  if (slug === "cat") return <CatIllustration />;
  return <AnimalArt slug={slug} />;
}

type ZooProps = Omit<ExplorerProps, "onExit"> & { navigation: ReactNode; onGreet: () => void };

export default function AnimalZoo(props: ZooProps) {
  const item = props.items[props.index];
  const slug = animalProfiles[item.name].slug;
  return (
    <Explorer {...props} species="动物" slug={slug} action={zooActs[slug].label}
      audio={{ description: "声音", caption: "", hint: "正在听动物声音" }}
      thumbnail={name => <Animal slug={animalProfiles[name].slug} />}>
      <span className="zoo-figure" key={slug}><Animal slug={slug} /></span>
    </Explorer>
  );
}
