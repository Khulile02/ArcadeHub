// src/app/state/progressStore.js
// (Needed by HubPage. If you already created this file, align the keys.)
const KEY = "valentine_progress_v1";

const defaultProgress = {
  game1Done: false,
  game2Done: false,
  game3Done: false,
  envelopeDone: false,
};

export function getProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaultProgress };
    const parsed = JSON.parse(raw);
    return { ...defaultProgress, ...parsed };
  } catch {
    return { ...defaultProgress };
  }
}

export function setProgress(patch) {
  const current = getProgress();
  const next = { ...current, ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function resetProgress() {
  localStorage.setItem(KEY, JSON.stringify({ ...defaultProgress }));
}

// Optional helpers you’ll call from games/envelope:
export const markGame1Done = () => setProgress({ game1Done: true });
export const markGame2Done = () => setProgress({ game2Done: true });
export const markGame3Done = () => setProgress({ game3Done: true });
export const markEnvelopeDone = () => setProgress({ envelopeDone: true });
