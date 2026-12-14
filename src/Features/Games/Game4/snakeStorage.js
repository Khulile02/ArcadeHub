export const SNAKE_STORAGE_KEY = "arcadehub-snake-best";
export const SNAKE_TARGET_SCORE = 100;

export function readSnakeBestScores() {
  const defaults = {
    easy: 0,
    medium: 0,
    hard: 0,
  };

  try {
    const saved = JSON.parse(localStorage.getItem(SNAKE_STORAGE_KEY) || "{}");

    for (const difficulty of Object.keys(defaults)) {
      const value = saved?.[difficulty];

      if (Number.isFinite(value) && value >= 0) {
        defaults[difficulty] = value;
      }
    }

    return defaults;
  } catch {
    return defaults;
  }
}

export function saveSnakeBestScores(scores) {
  try {
    localStorage.setItem(SNAKE_STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // The game remains playable without localStorage.
  }
}

export function hasCompletedSnake() {
  const scores = readSnakeBestScores();

  return Object.values(scores).some((score) => score >= SNAKE_TARGET_SCORE);
}

export function clearSnakeBestScores() {
  try {
    localStorage.removeItem(SNAKE_STORAGE_KEY);
  } catch {
    // Storage may be unavailable.
  }
}
