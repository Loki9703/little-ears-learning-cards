import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "../valley/ExplorerControls";
import { useFamily } from "./useFamily";
import { releasedOnToy } from "./touch";
import { type Cue } from "./games";
import prompts from "./prompts.json";

export function Tap({
  label,
  className = "",
  guide = false,
  disabled = false,
  children,
  act,
}: {
  label: string;
  className?: string;
  guide?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  act: (time: number) => void;
}) {
  const held = useRef<number | null>(null);
  return (
    <button
      className={className}
      aria-label={label}
      type="button"
      disabled={disabled}
      data-guide={guide || undefined}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        held.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onLostPointerCapture={(e) => {
        if (held.current === e.pointerId) held.current = null;
      }}
      onPointerUp={(e) => {
        if (held.current === e.pointerId) {
          held.current = null;
          if (releasedOnToy(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())) act(e.timeStamp);
        }
      }}
      onClick={(e) => {
        if (e.detail === 0) act(e.timeStamp);
      }}
    >
      {children}
    </button>
  );
}
export function Instruction({
  cue,
  listen,
  again,
  audible,
}: {
  cue: Cue;
  audible: boolean;
  listen: () => void;
  again?: () => void;
}) {
  const { showHint } = useFamily();
  const wasAudible = useRef(audible);
  useEffect(() => {
    // Unmuting hides the picture clue. Give the child the spoken question
    // straight away, without requiring a second press on the replay button.
    if (audible && !wasAudible.current && !again) listen();
    wasAudible.current = audible;
  }, [audible, again, listen]);
  return (
    <footer className="play-instruction">
      <button
        type="button"
        aria-label={(audible ? "再听一次，" : "再看提示，") + prompts[cue]}
        onClick={() => {
          if (!audible) showHint();
          listen();
        }}
      >
        <Icon name={audible ? "volume" : "sparkle"} />
        <span aria-live="polite">{prompts[cue]}</span>
      </button>
      {again && (
        <button type="button" className="again" data-guide="true" onClick={again}>
          再玩一次
          <Icon name="right" />
        </button>
      )}
    </footer>
  );
}
