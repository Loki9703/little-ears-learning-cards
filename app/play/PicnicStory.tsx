import { useEffect, useState } from "react";
import { Art } from "./Art";
import { PicnicArt } from "./PicnicArt";
import { Tap, Instruction } from "./Tap";
import { spoken, type Cue } from "./games";
import type { Say } from "./useClips";
import "./picnic.css";

type Fruit = "apple" | "orange";
type Phase = "pick" | "load" | "ride" | "drive" | "pass" | "share" | "eat" | "happy" | "back";
const motion: Partial<Record<Phase, [number, Phase]>> = {
  load: [650, "ride"],
  drive: [1200, "pass"],
  pass: [650, "share"],
  eat: [700, "happy"],
  happy: [1550, "back"],
  back: [950, "pick"],
};
export function PicnicStory({ say, audible }: { say: Say; audible: boolean }) {
  const [phase, setPhase] = useState<Phase>("pick");
  const [food, setFood] = useState<Fruit>("apple");
  const [gift, setGift] = useState<Fruit | null>(null);
  const stage =
    phase === "pick" || phase === "load" ? 0 : phase === "ride" || phase === "drive" || phase === "pass" ? 1 : 2;
  const cue: Cue =
    phase === "happy" || phase === "back"
      ? food === "apple"
        ? "appleFriend"
        : "orangeFriend"
      : (["pick", "ride", "share"] as const)[stage];
  useEffect(() => {
    const transition = motion[phase];
    if (!transition) return;
    const [ms, next] = transition;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => {
        if (next === "happy") {
          setGift(food);
          say([spoken(food === "apple" ? "appleFriend" : "orangeFriend")]);
        } else if (next === "ride" || next === "share") say([spoken(next)]);
        setPhase(next);
      },
      reduced && phase !== "happy" ? 120 : ms,
    );
    return () => clearTimeout(timer);
  }, [food, phase, say]);
  function pick(fruit: Fruit) {
    if (phase !== "pick") return;
    setFood(fruit);
    setGift(null);
    setPhase("load");
  }
  return (
    <>
      <div className="play-stage">
        <div className="outing">
          <div className="story-route" aria-hidden="true">
            {[food === "apple" ? "苹果" : "橙子", "公交车", "小兔子"].map((name, i) => (
              <span key={name} className={i === stage ? "here" : ""}>
                <Art name={name} />
              </span>
            ))}
          </div>
          <div
            className="picnic"
            data-phase={phase}
            data-food={phase === "pick" ? "" : food}
            data-gift={gift ?? ""}
          >
            <PicnicArt />
            {phase === "pick" && (
              <>
                <Tap className="spot apple" label="摘苹果" guide act={() => pick("apple")} />
                <Tap className="spot orange" label="摘橙子" act={() => pick("orange")} />
              </>
            )}
            {phase === "ride" && (
              <Tap className="spot ride" label="开小巴士去野餐" guide act={() => setPhase("drive")} />
            )}
            {phase === "share" && (
              <Tap className="spot share" label="请小兔吃水果" guide act={() => setPhase("eat")} />
            )}
          </div>
        </div>
      </div>
      <Instruction cue={cue} audible={audible} listen={() => say([spoken(cue)])} />
    </>
  );
}
