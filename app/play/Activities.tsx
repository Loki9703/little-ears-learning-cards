import { useEffect, useRef, useState, type ReactNode } from "react";
import { Art, Bush, Cake, Egg, House, Juice } from "./Art";
import { Tap, Instruction } from "./Tap";
import { effect, mixture, nextTargets, question, spoken, type Library, type Round } from "./games";
import type { Say } from "./useClips";
import { VehicleArt, type Pose } from "../town/Fleet";

type Props = { library: Library; round: Round; say: Say; audible: boolean; again: () => void };
export function Activities({ library, round, say, audible, again }: Props) {
  const [steps, setSteps] = useState<string[]>([]);
  const [nudge, setNudge] = useState("");
  const [assist, setAssist] = useState(false);
  const wait = useRef(0);
  const timeout = useRef(0);
  const [filling, setFilling] = useState(false);
  const { game, options, quiz, subject, answer } = round;
  const count = steps.length;
  const done = count === round.cues.length;
  const targets = filling ? [] : nextTargets(round, steps);
  const cue = round.cues[count] ?? round.result;
  const reveal = !audible || assist;
  useEffect(() => () => clearTimeout(timeout.current), []);
  function listen() {
    if (!audible) setAssist(true);
    say(question(cue, round, library));
  }
  function pick(name: string, time: number) {
    if (done || time < wait.current || filling) return;
    wait.current = time + 280;
    clearTimeout(timeout.current);
    // A tap directly on the flames can also start the whole rescue.
    if (game === "fire" && !count && name === "小木屋") {
      setFilling(true);
      setSteps(["消防栓"]);
      const engine = library.vehicles.items.find((item) => item.name === "消防车");
      if (engine?.effect) say([{ ...effect(engine), limit: 1500, volume: 0.38 }]);
      timeout.current = window.setTimeout(() => {
        setFilling(false);
        setSteps(["消防栓", "小木屋"]);
        say([spoken("safe")]);
      }, 1900);
      return;
    }
    if (!targets.includes(name)) {
      setNudge(name);
      setAssist(true);
      const other = quiz && library[quiz].items.find((c) => c.name === name);
      const answerClips = question(cue, round, library);
      if (other && other.effect && (quiz === "animals" || quiz === "vehicles")) {
        say([{ ...effect(other), limit: 850 }, ...answerClips]);
      } else say(answerClips);
      timeout.current = window.setTimeout(() => setNudge(""), 680);
      return;
    }
    setNudge("");
    setAssist(false);
    setSteps((prev) => [...prev, name]);
    const next = round.cues[count + 1];
    if (next) {
      say([spoken(next)]);
      if (game === "build") wait.current = time + 650;
    } else {
      say(question(round.result, round, library));
    }
  }
  function option(name: string, content: ReactNode, style: string, glow = true) {
    const guided = targets[0] === name;
    return (
      <Tap
        key={name}
        label={name}
        act={(time) => pick(name, time)}
        guide={guided}
        disabled={done || filling}
        className={[
          "toy",
          style,
          nudge === name ? "wiggle" : "",
          glow && guided ? "lit" : "",
          done && name === answer ? "chosen" : "",
        ].join(" ")}
      >
        {content}
      </Tap>
    );
  }
  function scene() {
    if (quiz)
      return (
        <>
          <div className="question-sign" aria-hidden="true">
            {round.swatch ? (
              <span className="swatch" style={{ background: round.swatch }} />
            ) : reveal || done ? (
              <Art name={answer!} />
            ) : (
              <SoundMark feature={quiz === "dinosaurs"} />
            )}
          </div>
          <div className={"choices compare count-" + options.length}>
            {options.map((name) =>
              option(
                name,
                <>
                  <Art name={name} />
                  <strong>{name}</strong>
                </>,
                "candidate",
                reveal,
              ),
            )}
          </div>
        </>
      );
    switch (game) {
      case "hide":
        return (
          <div className="choices hiding">
            {options.map((name) =>
              option(
                name,
                <>
                  {name === answer && done && (
                    <span className="pop-friend">
                      <Art name={subject!} />
                    </span>
                  )}
                  <Bush />
                  {nudge === name && (
                    <span className="fly-out">
                      <Art name="蝴蝶" />
                    </span>
                  )}
                </>,
                "hiding-place" + (name === answer && !done ? " rustle" : ""),
                false,
              ),
            )}
          </div>
        );
      case "feed":
        return (
          <>
            <div className={"hero diner" + (done ? " chewing" : "")}>
              <Art name={subject!} />
            </div>
            {!done && (
              <div className="wish">
                <Art name={answer!} />
              </div>
            )}
            <div className="choices dishes">
              {options.map((name) => option(name, <Art name={name} />, "dish", reveal))}
            </div>
            {done && (
              <span className="bite" data-from={options.indexOf(answer!)}>
                <Art name={answer!} />
              </span>
            )}
          </>
        );
      case "ducks":
        return (
          <>
            <div className="duck-mum">
              <Art name="小鸭" />
              <i>♥</i>
            </div>
            <div className="choices ducklings">
              {options.map((name, i) =>
                option(
                  name,
                  <Art name="小鸭" />,
                  "duckling scarf-" + i + (steps.includes(name) ? " joined" : ""),
                ),
              )}
            </div>
          </>
        );
      case "juice":
      case "cake":
        return (
          <>
            <div className="hero dessert">
              {game === "cake" ? (
                <Cake toppings={steps} />
              ) : (
                <Juice level={count} color={mixture(steps)} garnish={steps[0]} />
              )}
            </div>
            <div className="choices dishes">
              {options.map((name) => option(name, <Art name={name} />, "dish", false))}
            </div>
          </>
        );
      case "hatch":
      case "tracks":
        return done ? (
          <div className="hatched">
            <Art name={subject!} />
            <strong>{subject}</strong>
          </div>
        ) : game === "hatch" ? (
          option("恐龙蛋", <Egg cracks={count} />, "big-egg")
        ) : (
          <div className="trail">
            {options.map((name, i) =>
              option(name, <Art name="脚印" />, "track track-" + i + (i < count ? " passed" : "")),
            )}
          </div>
        );
      case "fire":
      case "build":
        return <Worksite game={game} step={count} option={option} />;
    }
  }
  return (
    <>
      <div className="play-stage" data-step={count} data-finished={done}>
        <div className="play-field">{scene()}</div>
        {done && (
          <div className="celebrate" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} style={{ left: i * 10 + 4 + "%", animationDelay: (i % 4) * 0.12 + "s" }}>
                {i % 3 ? "✦" : "♥"}
              </i>
            ))}
          </div>
        )}
      </div>
      {filling ? (
        <footer className="play-instruction">
          <span role="status">🚒 消防车正在装水</span>
        </footer>
      ) : (
        <Instruction cue={cue} audible={audible} listen={listen} again={done ? again : undefined} />
      )}
    </>
  );
}

function SoundMark({ feature }: { feature: boolean }) {
  if (feature) return <span className="mystery">?</span>;
  return (
    <svg aria-hidden="true" viewBox="0 0 120 110">
      <path
        d="M64 79Q57 90 50 86Q38 82 42 69Q44 63 34 53C5 20 62-7 77 26Q87 43 67 57L63 64"
        stroke="#a65e31"
        fill="#ffce92"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M44 43Q37 23 54 23Q70 24 61 39Q53 40 52 53"
        stroke="#ec8755"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M89 30Q102 42 88 53M99 18Q125 42 98 64"
        stroke="#25977e"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Worksite({
  game,
  step,
  option,
}: {
  game: "fire" | "build";
  step: number;
  option: (name: string, content: ReactNode, style: string) => ReactNode;
}) {
  const fire = game === "fire";
  const pose: Pose = {
    travel: 0,
    time: 0,
    speed: 0,
    tap: 0,
    action: 0,
    side: 0,
    loaded: step === 1,
    door: 0,
    rider: false,
    fired: false,
  };
  return (
    <div className={"worksite " + game}>
      {option(
        fire ? "消防栓" : "挖掘机",
        fire ? (
          <Art name="消防栓" />
        ) : (
          <svg viewBox="-145 -182 308 213" aria-hidden="true">
            <VehicleArt id="excavator" pose={{ ...pose, action: step === 1 ? 0.42 : 0 }} />
          </svg>
        ),
        "source",
      )}
      {option(fire ? "小木屋" : "小房子", <House level={fire ? 3 : step} fire={fire} />, "cottage")}
      {fire ? (
        <div className="rescue">
          <svg viewBox="-146 -178 292 204" aria-hidden="true">
            <VehicleArt id="firetruck" pose={{ ...pose, tap: step === 1 ? 1 : 0 }} />
          </svg>
        </div>
      ) : (
        option(
          "货车",
          <>
            <Art name="货车" />
            {!!step && <span className="sand" />}
          </>,
          "lorry",
        )
      )}
      {fire && step === 1 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="hose" aria-hidden="true">
          <path
            d="M0 0C4 100 91 126 100 58"
            stroke="#367ea1"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M0 0C4 100 91 126 100 58"
            stroke="#9cfcff"
            strokeWidth="5"
            strokeDasharray="12 7"
            fill="none"
          />
        </svg>
      )}
      {fire && step === 2 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="jet" aria-hidden="true">
          <path d="M0 98Q53-41 99 34" stroke="#3ec7fa" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path
            d="M0 98Q53-41 99 34"
            stroke="#d2ffff"
            strokeWidth="3"
            strokeDasharray="8 8"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
