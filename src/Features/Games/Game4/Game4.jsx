import { useEffect, useReducer, useRef } from "react";

import { useNavigate } from "react-router-dom";

import {
  readSnakeBestScores,
  saveSnakeBestScores,
  SNAKE_TARGET_SCORE,
} from "./snakeStorage";

import "./Game4.css";

// ==========================================
// GAME CONFIGURATION
// ==========================================

const BOARD_SIZE = 20;
const FOOD_POINTS = 10;
const POINTS_PER_LEVEL = 50;

const DIFFICULTIES = {
  easy: {
    label: "Easy",
    delay: 200,
    minDelay: 90,
    description: "Relaxed movement speed",
  },

  medium: {
    label: "Medium",
    delay: 150,
    minDelay: 70,
    description: "Balanced arcade experience",
  },

  hard: {
    label: "Hard",
    delay: 100,
    minDelay: 45,
    description: "Fast-paced challenge",
  },
};

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const KEY_DIRECTIONS = {
  arrowup: "up",
  arrowdown: "down",
  arrowleft: "left",
  arrowright: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

const BOARD_CELLS = Array.from(
  { length: BOARD_SIZE * BOARD_SIZE },
  (_, index) => ({
    x: index % BOARD_SIZE,
    y: Math.floor(index / BOARD_SIZE),
  }),
);

// ==========================================
// GAME UTILITIES
// ==========================================

function samePosition(first, second) {
  return first.x === second.x && first.y === second.y;
}

function createSnake() {
  return [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
}

function generateFood(snake, randomValue) {
  const occupied = new Set(snake.map(({ x, y }) => `${x},${y}`));

  const available = BOARD_CELLS.filter(
    ({ x, y }) => !occupied.has(`${x},${y}`),
  );

  if (available.length === 0) {
    return null;
  }

  const index = Math.min(
    available.length - 1,
    Math.floor(randomValue * available.length),
  );

  return available[index];
}

function getLevel(score) {
  return 1 + Math.floor(score / POINTS_PER_LEVEL);
}

function getMovementDelay(score, difficulty) {
  const config = DIFFICULTIES[difficulty];
  const level = getLevel(score);

  return Math.max(config.minDelay, config.delay - (level - 1) * 12);
}

// ==========================================
// INITIAL GAME STATE
// ==========================================

function createRound(
  difficulty,
  bestScores,
  randomValue = 0.5,
  status = "ready",
) {
  const snake = createSnake();

  return {
    difficulty,
    bestScores,
    snake,
    food: generateFood(snake, randomValue),
    direction: DIRECTIONS.right,
    pendingDirection: null,
    score: 0,
    status,
    reason: "",
    newBest: false,
  };
}

function initializeGame() {
  return createRound("medium", readSnakeBestScores());
}

// ==========================================
// GAME REDUCER
// ==========================================

function gameReducer(state, action) {
  switch (action.type) {
    // Start or restart a round.

    case "START":
      return createRound(
        state.difficulty,
        state.bestScores,
        action.random,
        "running",
      );

    // Difficulty can only change outside a round.

    case "DIFFICULTY":
      if (
        state.status === "running" ||
        state.status === "paused" ||
        !DIFFICULTIES[action.difficulty]
      ) {
        return state;
      }

      return createRound(action.difficulty, state.bestScores);

    // Pause and resume.

    case "TOGGLE_PAUSE":
      if (state.status === "running") {
        return {
          ...state,
          status: "paused",
        };
      }

      if (state.status === "paused") {
        return {
          ...state,
          status: "running",
        };
      }

      return state;

    case "PAUSE":
      if (state.status !== "running") {
        return state;
      }

      return {
        ...state,
        status: "paused",
      };

    // Change the snake's direction.

    case "TURN": {
      if (state.status !== "running" || state.pendingDirection) {
        return state;
      }

      const nextDirection = DIRECTIONS[action.direction];

      if (!nextDirection) return state;

      const sameDirection =
        nextDirection.x === state.direction.x &&
        nextDirection.y === state.direction.y;

      if (sameDirection) return state;

      // Prevent reversing directly into the snake.

      const isReverse =
        nextDirection.x === -state.direction.x &&
        nextDirection.y === -state.direction.y;

      if (isReverse) return state;

      return {
        ...state,
        pendingDirection: nextDirection,
      };
    }

    // ======================================
    // MAIN GAME LOOP
    // ======================================

    case "TICK": {
      if (state.status !== "running") {
        return state;
      }

      const direction = state.pendingDirection || state.direction;

      const head = state.snake[0];

      const nextHead = {
        x: head.x + direction.x,
        y: head.y + direction.y,
      };

      // Wall collision.

      const hitWall =
        nextHead.x < 0 ||
        nextHead.y < 0 ||
        nextHead.x >= BOARD_SIZE ||
        nextHead.y >= BOARD_SIZE;

      if (hitWall) {
        return {
          ...state,
          status: "gameover",
          reason: "You hit the wall.",
          pendingDirection: null,
        };
      }

      const ateFood = state.food !== null && samePosition(nextHead, state.food);

      // When food is not collected, the tail moves.
      // Moving into the previous tail cell is allowed.

      const collisionBody = ateFood ? state.snake : state.snake.slice(0, -1);

      const hitBody = collisionBody.some((segment) =>
        samePosition(segment, nextHead),
      );

      if (hitBody) {
        return {
          ...state,
          status: "gameover",
          reason: "You collided with your own snake.",
          pendingDirection: null,
        };
      }

      // Move the snake.

      const nextSnake = [nextHead, ...state.snake];

      let nextScore = state.score;
      let nextFood = state.food;
      let nextStatus = "running";
      let reason = "";

      let nextBestScores = state.bestScores;
      let newBest = state.newBest;

      if (ateFood) {
        nextScore += FOOD_POINTS;

        // Grow the snake and generate new food.

        nextFood = generateFood(nextSnake, action.random);

        const previousBest = state.bestScores[state.difficulty] || 0;

        if (nextScore > previousBest) {
          nextBestScores = {
            ...state.bestScores,
            [state.difficulty]: nextScore,
          };

          newBest = true;
        }

        // The snake fills the entire board.

        if (nextFood === null) {
          nextStatus = "won";
          reason = "You filled the entire board!";
        }
      } else {
        // Normal movement does not increase length.

        nextSnake.pop();
      }

      return {
        ...state,
        snake: nextSnake,
        direction,
        pendingDirection: null,
        food: nextFood,
        score: nextScore,
        bestScores: nextBestScores,
        newBest,
        status: nextStatus,
        reason,
      };
    }

    default:
      return state;
  }
}

// ==========================================
// REUSABLE ICONS
// ==========================================

function SnakeIcon({ name, size = 24 }) {
  const icons = {
    back: (
      <>
        <path d="M20 12H4" />
        <path d="m10 6-6 6 6 6" />
      </>
    ),

    up: <path d="M12 20V4m-6 6 6-6 6 6" />,

    down: <path d="M12 4v16m-6-6 6 6 6-6" />,

    left: <path d="M20 12H4m6-6-6 6 6 6" />,

    right: <path d="M4 12h16m-6-6 6 6-6 6" />,

    play: <path d="m8 5 12 7-12 7V5Z" />,

    pause: (
      <>
        <rect x="6" y="4" width="4" height="16" rx="1" />
        <rect x="14" y="4" width="4" height="16" rx="1" />
      </>
    ),

    reset: (
      <>
        <path d="M3 12a9 9 0 1 1 3 7" />
        <path d="M3 4v8h8" />
      </>
    ),

    trophy: (
      <>
        <path d="M8 21h8M12 17v4" />
        <path d="M7 3h10v7a5 5 0 0 1-10 0V3Z" />
        <path d="M7 5H3v2a4 4 0 0 0 4 4" />
        <path d="M17 5h4v2a4 4 0 0 1-4 4" />
      </>
    ),

    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),

    speed: (
      <>
        <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z" />
      </>
    ),

    snake: (
      <>
        <path d="M4 20v-6h8V5h7" strokeWidth="5" strokeLinejoin="round" />

        <circle cx="20" cy="4" r="0.8" fill="currentColor" />

        <circle cx="20" cy="6" r="0.8" fill="currentColor" />
      </>
    ),

    check: <path d="m5 12 4 4L19 6" />,

    keyboard: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />

        <path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01" />
        <path d="M6 13h.01M10 13h.01M14 13h.01M18 13h.01" />
        <path d="M8 16h8" />
      </>
    ),
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

// ==========================================
// STATISTIC CARD
// ==========================================

function SnakeStat({ label, value, icon }) {
  return (
    <article className="snake-stat-card">
      <div className="snake-stat-icon">
        <SnakeIcon name={icon} size={22} />
      </div>

      <div className="snake-stat-content">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

// ==========================================
// SNAKE BOARD
// ==========================================

function SnakeBoard({ snake, food, direction }) {
  const snakePositions = new Map(
    snake.map((segment, index) => [`${segment.x},${segment.y}`, index]),
  );

  const headDirection =
    direction.x === 1
      ? "right"
      : direction.x === -1
        ? "left"
        : direction.y === -1
          ? "up"
          : "down";

  return (
    <div className="snake-grid" aria-hidden="true">
      {BOARD_CELLS.map((cell) => {
        const key = `${cell.x},${cell.y}`;

        const snakeIndex = snakePositions.get(key);

        const isSnake = snakeIndex !== undefined;

        const isHead = snakeIndex === 0;

        const isFood = food !== null && samePosition(cell, food);

        return (
          <div
            key={key}
            className={[
              "snake-cell",
              isSnake ? "cell-snake" : "",
              isHead ? "cell-head" : "",
              isHead ? `head-${headDirection}` : "",
              isFood ? "cell-food" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {isHead && (
              <>
                <span className="snake-eye eye-one" />
                <span className="snake-eye eye-two" />
              </>
            )}

            {isFood && <span className="snake-food" />}
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// DIRECTIONAL CONTROLS
// ==========================================

function DirectionControls({ onDirection, disabled }) {
  return (
    <div
      className="snake-direction-controls"
      aria-label="Snake direction controls"
    >
      {["up", "left", "down", "right"].map((direction) => (
        <button
          type="button"
          key={direction}
          className={`snake-direction-button direction-${direction}`}
          aria-label={`Move ${direction}`}
          disabled={disabled}
          onClick={() => onDirection(direction)}
        >
          <SnakeIcon name={direction} size={23} />
        </button>
      ))}
    </div>
  );
}

// ==========================================
// MAIN GAME COMPONENT
// ==========================================

export default function Game4() {
  const navigate = useNavigate();

  const boardRef = useRef(null);

  const [state, dispatch] = useReducer(gameReducer, undefined, initializeGame);

  const {
    snake,
    food,
    direction,
    score,
    difficulty,
    bestScores,
    status,
    reason,
    newBest,
  } = state;

  // ==========================================
  // DERIVED VALUES
  // ==========================================

  const isRunning = status === "running";
  const isPaused = status === "paused";

  const isFinished = status === "gameover" || status === "won";

  const level = getLevel(score);

  const movementDelay = getMovementDelay(score, difficulty);

  const personalBest = bestScores[difficulty] || 0;

  const foodsCollected = score / FOOD_POINTS;

  const completionPercentage = Math.min(
    100,
    Math.round((score / SNAKE_TARGET_SCORE) * 100),
  );

  const challengeCompleted = score >= SNAKE_TARGET_SCORE;

  const previousCompletion = Object.values(bestScores).some(
    (value) => value >= SNAKE_TARGET_SCORE,
  );

  // ==========================================
  // PAGE INITIALIZATION
  // ==========================================

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }, []);

  // ==========================================
  // SAVE PERSONAL BESTS
  // ==========================================

  useEffect(() => {
    saveSnakeBestScores(bestScores);
  }, [bestScores]);

  // ==========================================
  // AUTOMATIC GAME LOOP
  // ==========================================

  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      dispatch({
        type: "TICK",
        random: Math.random(),
      });
    }, movementDelay);

    return () => window.clearInterval(interval);
  }, [isRunning, movementDelay]);

  // ==========================================
  // KEYBOARD CONTROLS
  // ==========================================

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
      }

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();

      const nextDirection = KEY_DIRECTIONS[key];

      if (nextDirection && status === "running") {
        event.preventDefault();

        dispatch({
          type: "TURN",
          direction: nextDirection,
        });

        return;
      }

      // Space or P pauses and resumes the game.
      // Preserve native Space activation on buttons.

      const isButton =
        target instanceof HTMLElement && target.closest("button");

      if (
        (key === "p" || (key === " " && !isButton)) &&
        (status === "running" || status === "paused")
      ) {
        event.preventDefault();

        if (!event.repeat) {
          dispatch({ type: "TOGGLE_PAUSE" });
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [status]);

  // ==========================================
  // PAUSE WHEN USER LEAVES THE TAB
  // ==========================================

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden) {
        dispatch({ type: "PAUSE" });
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Focus the board when the game starts.

  useEffect(() => {
    if (isRunning) {
      boardRef.current?.focus({
        preventScroll: true,
      });
    }
  }, [isRunning]);

  // ==========================================
  // GAME ACTIONS
  // ==========================================

  function goToHub() {
    navigate("/hub");
  }

  function startGame() {
    dispatch({
      type: "START",
      random: Math.random(),
    });
  }

  function changeDifficulty(value) {
    dispatch({
      type: "DIFFICULTY",
      difficulty: value,
    });
  }

  function changeDirection(value) {
    dispatch({
      type: "TURN",
      direction: value,
    });
  }

  function togglePause() {
    dispatch({
      type: "TOGGLE_PAUSE",
    });
  }

  return (
    <main className="arcade-snake">
      <div className="snake-layout">
        {/* NAVIGATION */}

        <header className="snake-navbar">
          <button
            type="button"
            className="snake-secondary-button"
            onClick={goToHub}
          >
            <SnakeIcon name="back" size={17} />
            Back to Hub
          </button>

          <button type="button" className="snake-brand" onClick={goToHub}>
            Arcade<span>Hub</span>
          </button>
        </header>

        {/* PAGE HEADER */}

        <section className="snake-page-header">
          <div>
            <span className="snake-eyebrow">Game 04 / Classic Arcade</span>

            <h1>Snake</h1>

            <p>
              Collect food, grow your snake and survive for as long as possible.
            </p>
          </div>

          <div className="snake-header-icon">
            <SnakeIcon name="snake" size={35} />
          </div>
        </section>

        {/* STATISTICS */}

        <section className="snake-statistics">
          <SnakeStat label="Current Score" value={score} icon="target" />

          <SnakeStat label="Personal Best" value={personalBest} icon="trophy" />

          <SnakeStat label="Level" value={level} icon="speed" />
        </section>

        {/* MAIN GAME AREA */}

        <div className="snake-game-layout">
          {/* GAME BOARD PANEL */}

          <section className="snake-game-panel">
            <div className="snake-board-header">
              <div>
                <h2>Game Board</h2>

                <p>
                  {BOARD_SIZE} × {BOARD_SIZE} Board
                  {" · "}
                  {DIFFICULTIES[difficulty].label}
                </p>
              </div>

              <div className="snake-board-actions">
                <button
                  type="button"
                  className="snake-secondary-button"
                  disabled={!isRunning && !isPaused}
                  onClick={togglePause}
                >
                  <SnakeIcon name={isPaused ? "play" : "pause"} size={16} />

                  {isPaused ? "Resume" : "Pause"}
                </button>

                <button
                  type="button"
                  className="snake-secondary-button"
                  onClick={startGame}
                  disabled={status === "ready"}
                >
                  <SnakeIcon name="reset" size={16} />
                  Restart
                </button>
              </div>
            </div>

            {/* BOARD */}

            <div
              className="snake-board-wrapper"
              ref={boardRef}
              tabIndex={0}
              aria-label="Snake game board"
            >
              <SnakeBoard snake={snake} food={food} direction={direction} />

              {/* READY SCREEN */}

              {status === "ready" && (
                <div className="snake-overlay">
                  <div className="snake-overlay-card">
                    <div className="snake-overlay-icon">
                      <SnakeIcon name="snake" size={32} />
                    </div>

                    <h2>Ready to play?</h2>

                    <p>
                      Collect food and avoid hitting the walls or your own body.
                    </p>

                    <button
                      type="button"
                      className="snake-primary-button"
                      onClick={startGame}
                    >
                      <SnakeIcon name="play" size={17} />
                      Start Game
                    </button>
                  </div>
                </div>
              )}

              {/* PAUSED SCREEN */}

              {isPaused && (
                <div className="snake-overlay">
                  <div className="snake-overlay-card">
                    <div className="snake-overlay-icon">
                      <SnakeIcon name="pause" size={30} />
                    </div>

                    <h2>Game Paused</h2>

                    <p>Resume whenever you are ready.</p>

                    <button
                      type="button"
                      className="snake-primary-button"
                      onClick={togglePause}
                    >
                      <SnakeIcon name="play" size={17} />
                      Resume Game
                    </button>
                  </div>
                </div>
              )}

              {/* GAME OVER / WIN SCREEN */}

              {isFinished && (
                <div className="snake-overlay">
                  <div className="snake-overlay-card">
                    <div className="snake-overlay-icon">
                      <SnakeIcon
                        name={
                          status === "won" || challengeCompleted
                            ? "trophy"
                            : "target"
                        }
                        size={32}
                      />
                    </div>

                    <h2>
                      {status === "won" ? "Board Completed!" : "Game Over"}
                    </h2>

                    <p>{reason}</p>

                    <div className="snake-final-score">
                      <span>Final Score</span>
                      <strong>{score}</strong>
                    </div>

                    {newBest && (
                      <div className="snake-new-best">
                        <SnakeIcon name="trophy" size={16} />
                        New Personal Best
                      </div>
                    )}

                    {challengeCompleted && (
                      <div className="snake-complete-message">
                        <SnakeIcon name="check" size={17} />
                        Challenge Completed
                      </div>
                    )}

                    <div className="snake-overlay-actions">
                      <button
                        type="button"
                        className="snake-primary-button"
                        onClick={startGame}
                      >
                        <SnakeIcon name="reset" size={17} />
                        Play Again
                      </button>

                      <button
                        type="button"
                        className="snake-secondary-button"
                        onClick={goToHub}
                      >
                        Back to Hub
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* COMPLETION PROGRESS */}

            <div className="snake-progress-section">
              <div className="snake-progress-heading">
                <span>Challenge Progress</span>

                <strong>
                  {Math.min(score, SNAKE_TARGET_SCORE)} / {SNAKE_TARGET_SCORE}
                </strong>
              </div>

              <div
                className="snake-progress-track"
                role="progressbar"
                aria-label="Snake challenge progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={completionPercentage}
              >
                <div
                  className="snake-progress-fill"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />
              </div>

              <p className="snake-progress-note">
                {challengeCompleted
                  ? "Target reached! Keep playing to improve your score."
                  : `Reach ${SNAKE_TARGET_SCORE} points to complete the challenge.`}
              </p>
            </div>

            {/* MOBILE CONTROLS */}

            <div className="snake-controls-section">
              <DirectionControls
                onDirection={changeDirection}
                disabled={!isRunning}
              />

              <p>Use arrow keys, WASD or the directional buttons.</p>
            </div>
          </section>

          {/* ======================================
              SIDEBAR
          ====================================== */}

          <aside className="snake-sidebar">
            {/* DIFFICULTY */}

            <section className="snake-side-card">
              <div className="snake-side-heading">
                <SnakeIcon name="speed" size={20} />
                <h3>Difficulty</h3>
              </div>

              <p>Choose your preferred movement speed.</p>

              <div className="snake-difficulty-list">
                {Object.entries(DIFFICULTIES).map(([key, item]) => (
                  <button
                    type="button"
                    key={key}
                    disabled={isRunning || isPaused}
                    aria-pressed={difficulty === key}
                    className={`snake-difficulty-option ${
                      difficulty === key ? "selected" : ""
                    }`}
                    onClick={() => changeDifficulty(key)}
                  >
                    <span className="snake-difficulty-dot" />

                    <span className="snake-difficulty-text">
                      <strong>{item.label}</strong>

                      <small>{item.description}</small>
                    </span>

                    {difficulty === key && <SnakeIcon name="check" size={18} />}
                  </button>
                ))}
              </div>

              {(isRunning || isPaused) && (
                <span className="snake-setting-note">
                  Difficulty can be changed after the current round.
                </span>
              )}
            </section>

            {/* GAME STATISTICS */}

            <section className="snake-side-card">
              <div className="snake-side-heading">
                <SnakeIcon name="target" size={20} />
                <h3>Game Statistics</h3>
              </div>

              <div className="snake-detail-row">
                <span>Food collected</span>
                <strong>{foodsCollected}</strong>
              </div>

              <div className="snake-detail-row">
                <span>Snake length</span>
                <strong>{snake.length}</strong>
              </div>

              <div className="snake-detail-row">
                <span>Current level</span>
                <strong>{level}</strong>
              </div>

              <div className="snake-detail-row">
                <span>Movement interval</span>

                <strong>{movementDelay} ms</strong>
              </div>

              <div className="snake-detail-row">
                <span>Challenge status</span>

                <strong
                  className={previousCompletion ? "snake-success-text" : ""}
                >
                  {previousCompletion ? "Completed" : "Not completed"}
                </strong>
              </div>
            </section>

            {/* PERSONAL BESTS */}

            <section className="snake-side-card">
              <div className="snake-side-heading">
                <SnakeIcon name="trophy" size={20} />
                <h3>Personal Bests</h3>
              </div>

              {Object.entries(DIFFICULTIES).map(([key, item]) => (
                <div className="snake-detail-row" key={key}>
                  <span>{item.label}</span>

                  <strong>{bestScores[key] || 0} pts</strong>
                </div>
              ))}
            </section>

            {/* GAME INSTRUCTIONS */}

            <section className="snake-side-card">
              <div className="snake-side-heading">
                <SnakeIcon name="keyboard" size={20} />
                <h3>How to Play</h3>
              </div>

              <div className="snake-keyboard-row">
                <span>Move up</span>
                <div>
                  <kbd>↑</kbd>
                  <kbd>W</kbd>
                </div>
              </div>

              <div className="snake-keyboard-row">
                <span>Move left</span>
                <div>
                  <kbd>←</kbd>
                  <kbd>A</kbd>
                </div>
              </div>

              <div className="snake-keyboard-row">
                <span>Move down</span>
                <div>
                  <kbd>↓</kbd>
                  <kbd>S</kbd>
                </div>
              </div>

              <div className="snake-keyboard-row">
                <span>Move right</span>
                <div>
                  <kbd>→</kbd>
                  <kbd>D</kbd>
                </div>
              </div>

              <div className="snake-keyboard-row">
                <span>Pause / Resume</span>
                <div>
                  <kbd>Space</kbd>
                  <kbd>P</kbd>
                </div>
              </div>

              <div className="snake-instructions">
                <p>
                  Collect food to earn 10 points and increase your snake's
                  length.
                </p>

                <p>
                  Every 50 points increases your level and movement speed until
                  the speed cap.
                </p>

                <p>Avoid colliding with the walls or your own snake.</p>
              </div>
            </section>
          </aside>
        </div>

        {/* FOOTER */}

        <footer className="snake-footer">
          <span>© {new Date().getFullYear()} ArcadeHub</span>

          <span>Snake / Game 04</span>
        </footer>
      </div>
    </main>
  );
}
