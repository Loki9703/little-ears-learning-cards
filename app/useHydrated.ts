import { useSyncExternalStore } from "react";

// React uses the server snapshot for each subtree's first hydration render,
// including an Activity that becomes visible later than its parent.
const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
