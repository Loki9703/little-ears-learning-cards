import { createContext, useContext } from "react";
import { useHydrated } from "../useHydrated";

export type Settings = {
  baby: boolean;
  hints: boolean;
  sky: "auto" | "day" | "night";
  weather: "clear" | "rain" | "snow";
};
export const defaults: Settings = { baby: true, hints: true, sky: "auto", weather: "clear" };

type FamilyState = Settings & {
  update: (choices: Partial<Settings>) => void;
  play: () => void;
  playing: boolean;
  showHint: () => void;
};
const standalone: FamilyState = {
  ...defaults, baby: false, update: () => {}, play: () => {}, playing: false, showHint: () => {},
};
export const FamilyContext = createContext<FamilyState>(standalone);

// An Activity can hydrate later than its parent. Each reader must see the
// server defaults on its own first hydration pass, even after a saved choice
// has reached the parent. Context handles subsequent changes.
export function useFamily() {
  const state = useContext(FamilyContext);
  const hydrated = useHydrated();
  return hydrated || state === standalone ? state : { ...state, ...defaults };
}
