import { createContext, useContext } from "react";

export type Settings = {
  baby: boolean;
  hints: boolean;
  sky: "auto" | "day" | "night";
  weather: "clear" | "rain" | "snow";
};
export const defaults: Settings = { baby: true, hints: true, sky: "auto", weather: "clear" };

export const FamilyContext = createContext<
  Settings & {
    update: (choices: Partial<Settings>) => void;
    play: () => void;
    playing: boolean;
    showHint: () => void;
  }
>({ ...defaults, baby: false, update: () => {}, play: () => {}, playing: false, showHint: () => {} });

export const useFamily = () => useContext(FamilyContext);
