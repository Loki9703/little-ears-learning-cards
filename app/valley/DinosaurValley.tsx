"use client";

import { dinosaurIllustrationByName } from "../dinosaurMotion";
import { Explorer, type ExplorerProps } from "./Explorer";
import { performances } from "./motion";

const slugFor = (name: string) => dinosaurIllustrationByName[name as keyof typeof dinosaurIllustrationByName];

export default function DinosaurValley(props: ExplorerProps & {navigation?: React.ReactNode}) {
  const slug = slugFor(props.items[props.index].name);
  return (
    <Explorer {...props} species="恐龙" slug={slug} action={performances[slug].label}
      audio={{ description: "模拟叫声", caption: "模拟叫声 · ", hint: "正在听模拟叫声" }}
      thumbnail={name => (
        // The catalog shares the WebP already loaded for the stage.
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" src={`/illustrations/dinosaurs/${slugFor(name)}.webp`} loading="lazy" decoding="async" draggable={false} />
      )}>
      {/* The stage loads the original transparent WebP for the WebGL texture and hit mask. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="valley-art" alt="" draggable={false} />
      <canvas className="valley-canvas" aria-hidden="true" />
    </Explorer>
  );
}
