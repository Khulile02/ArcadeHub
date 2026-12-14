// src/app/state/nowPlayingStore.js
import { useSyncExternalStore } from "react";

3

let state = { title: "Valentine Playlist", subtitle: "WHY" };
const listeners = new Set();

export function setNowPlaying(next) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function useNowPlaying() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state
  );
}
