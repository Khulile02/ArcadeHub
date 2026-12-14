import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { markGame3Done } from "../../../App/State/ProgressStore";

import "./Game3.css";

// ==========================================
// GAME CONFIGURATION
// ==========================================

const DIFFICULTIES = {
  easy: {
    label: "Easy",
    size: 4,
    treasures: 4,
    attempts: 12,
  },
  medium: {
    label: "Medium",
    size: 5,
    treasures: 5,
    attempts: 16,
  },
  hard: {
    label: "Hard",
    size: 6,
    treasures: 6,
    attempts: 19,
  },
};

const POINTS_PER_TREASURE = 100;
const BONUS_PER_ATTEMPT = 20;
const STORAGE_KEY = "arcadehub-treasure-best";

// ==========================================
// GENERATE RANDOM TREASURE POSITIONS
// ==========================================

function generateTreasures(size, treasureCount) {
  const positions = Array.from({ length: size * size }, (_, index) => index);

  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  return positions.slice(0, treasureCount);
}

// ==========================================
// GENERATE A NEW GAME
// ==========================================

function createRound(config) {
  return {
    treasures: generateTreasures(config.size, config.treasures),
    revealed: [],
    found: 0,
    attempts: config.attempts,
    score: 0,
    bonus: 0,
    status: "playing",
    newBest: false,
    feedback: {
      type: "neutral",
      message: "Select any tile to begin exploring.",
    },
  };
}

// ==========================================
// COUNT NEARBY TREASURES
// ==========================================

function countNearbyTreasures(index, treasures, size) {
  const row = Math.floor(index / size);
  const column = index % size;

  return treasures.filter((treasureIndex) => {
    const treasureRow = Math.floor(treasureIndex / size);

    const treasureColumn = treasureIndex % size;

    const rowDistance = Math.abs(row - treasureRow);

    const columnDistance = Math.abs(column - treasureColumn);

    return treasureIndex !== index && rowDistance <= 1 && columnDistance <= 1;
  }).length;
}

// ==========================================
// PERSONAL BEST STORAGE
// ==========================================

function loadBestScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};
  } catch {
    return {};
  }
}

function saveBestScores(scores) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // The game remains playable without storage.
  }
}

// ==========================================
// REUSABLE ICON COMPONENT
// ==========================================

function TreasureIcon({ name, size = 24 }) {
  const icons = {
    back: (
      <>
        <path d="M20 12H4" />
        <path d="m10 6-6 6 6 6" />
      </>
    ),

    arrow: (
      <>
        <path d="M4 12h16" />
        <path d="m14 6 6 6-6 6" />
      </>
    ),

    gem: (
      <>
        <path d="M6 3h12l4 6-10 12L2 9l4-6Z" />
        <path d="M2 9h20M6 3l6 18 6-18" />
      </>
    ),

    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),

    trophy: (
      <>
        <path d="M8 21h8M12 17v4" />
        <path d="M7 3h10v7a5 5 0 0 1-10 0V3Z" />
        <path d="M7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4" />
      </>
    ),

    check: <path d="m5 12 4 4L19 6" />,

    close: <path d="m6 6 12 12M18 6 6 18" />,

    reset: (
      <>
        <path d="M3 12a9 9 0 1 1 3 7" />
        <path d="M3 4v8h8" />
      </>
    ),

    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
        <path d="M9 3v15M15 6v15" />
      </>
    ),

    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),

    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),

    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 7h.01" />
      </>
    ),

    settings: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
        <circle cx="8" cy="7" r="2" fill="currentColor" />
        <circle cx="15" cy="12" r="2" fill="currentColor" />
        <circle cx="10" cy="17" r="2" fill="currentColor" />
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
// STATISTICS CARD
// ==========================================

function TreasureStat({ label, value, icon }) {
  return (
    <article className="th-stat-card">
      <div className="th-stat-icon">
        <TreasureIcon name={icon} size={22} />
      </div>

      <div className="th-stat-content">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

// ==========================================
// INDIVIDUAL BOARD TILE
// ==========================================

function TreasureTile({ index, size, treasures, revealed, finished, onClick }) {
  const isRevealed = revealed.includes(index);

  const isTreasure = treasures.includes(index);

  const isMissed = finished && isTreasure && !isRevealed;

  const isFound = isRevealed && isTreasure;

  const nearbyCount = countNearbyTreasures(index, treasures, size);

  let tileClass = "tile-hidden";

  if (isFound) {
    tileClass = "tile-treasure";
  } else if (isMissed) {
    tileClass = "tile-missed";
  } else if (isRevealed) {
    tileClass = "tile-revealed";
  }

  const row = Math.floor(index / size) + 1;
  const column = (index % size) + 1;

  const location = `Row ${row}, column ${column}`;

  let accessibleLabel = `${location}: unexplored`;

  if (isFound) {
    accessibleLabel = `${location}: treasure found`;
  } else if (isMissed) {
    accessibleLabel = `${location}: missed treasure`;
  } else if (isRevealed) {
    accessibleLabel = `${location}: ${nearbyCount} nearby treasures`;
  }

  return (
    <button
      type="button"
      className={`th-tile ${tileClass}`}
      disabled={isRevealed || finished}
      onClick={onClick}
      aria-label={accessibleLabel}
    >
      {isFound || isMissed ? (
        <>
          <TreasureIcon name="gem" size={35} />

          {isFound && (
            <span className="th-tile-check">
              <TreasureIcon name="check" size={13} />
            </span>
          )}
        </>
      ) : isRevealed ? (
        <span
          className={`th-clue-number ${nearbyCount === 0 ? "clue-zero" : ""}`}
        >
          {nearbyCount}
        </span>
      ) : (
        <>
          <span className="th-question-mark">?</span>

          <span className="th-tile-coordinate">
            {String.fromCharCode(65 + column - 1)}
            {row}
          </span>
        </>
      )}
    </button>
  );
}

// ==========================================
// MAIN GAME COMPONENT
// ==========================================

export default function Game3() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("medium");

  const [round, setRound] = useState(null);

  const [bestScores, setBestScores] = useState(loadBestScores);

  const config = DIFFICULTIES[difficulty];

  const stage = round ? round.status : "intro";

  const finished = stage === "won" || stage === "lost";

  const hasWon = stage === "won";

  const personalBest = bestScores[difficulty] || 0;

  const progressPercentage = round
    ? Math.round((round.found / config.treasures) * 100)
    : 0;

  const attemptsUsed = round ? config.attempts - round.attempts : 0;

  const accuracy =
    round && attemptsUsed > 0
      ? Math.round((round.found / attemptsUsed) * 100)
      : 0;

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
  // NAVIGATION
  // ==========================================

  function goToHub() {
    navigate("/hub");
  }

  // ==========================================
  // START OR RESTART GAME
  // ==========================================

  function startGame() {
    setRound(createRound(config));

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  function returnToSettings() {
    setRound(null);

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  // ==========================================
  // TILE EXPLORATION
  // ==========================================

  function revealTile(index) {
    if (
      !round ||
      round.status !== "playing" ||
      round.revealed.includes(index)
    ) {
      return;
    }

    const isTreasure = round.treasures.includes(index);

    const remainingAttempts = round.attempts - 1;

    const nextFound = round.found + (isTreasure ? 1 : 0);

    const nextRevealed = [...round.revealed, index];

    let nextScore = round.score + (isTreasure ? POINTS_PER_TREASURE : 0);

    let bonus = 0;
    let nextStatus = "playing";
    let newBest = false;

    let feedback;

    // ========================================
    // TREASURE FOUND
    // ========================================

    if (isTreasure) {
      feedback = {
        type: "success",
        message: `Treasure discovered! +${POINTS_PER_TREASURE} points.`,
      };
    } else {
      const nearby = countNearbyTreasures(index, round.treasures, config.size);

      feedback = {
        type: "neutral",
        message:
          nearby === 0
            ? "No treasures nearby. Explore another area."
            : `${nearby} ${
                nearby === 1 ? "treasure is" : "treasures are"
              } located around this tile, including any already found.`,
      };
    }

    // ========================================
    // WIN CONDITION
    // ========================================

    if (nextFound === config.treasures) {
      nextStatus = "won";

      bonus = remainingAttempts * BONUS_PER_ATTEMPT;

      nextScore += bonus;

      feedback = {
        type: "success",
        message: "All treasures discovered!",
      };

      markGame3Done();
    }

    // ========================================
    // LOSS CONDITION
    // ========================================
    else if (remainingAttempts === 0) {
      nextStatus = "lost";

      feedback = {
        type: "incorrect",
        message:
          "No attempts remaining. The missed treasures are now revealed.",
      };
    }

    // ========================================
    // SAVE PERSONAL BEST
    // ========================================

    if (nextStatus !== "playing") {
      const previousBest = bestScores[difficulty] || 0;

      if (nextScore > previousBest) {
        const updatedScores = {
          ...bestScores,
          [difficulty]: nextScore,
        };

        setBestScores(updatedScores);
        saveBestScores(updatedScores);

        newBest = true;
      }
    }

    // ========================================
    // UPDATE GAME STATE
    // ========================================

    setRound({
      ...round,
      revealed: nextRevealed,
      found: nextFound,
      attempts: remainingAttempts,
      score: nextScore,
      bonus,
      status: nextStatus,
      feedback,
      newBest,
    });
  }

  return (
    <main className="arcade-treasure">
      <div className="th-layout">
        {/* NAVIGATION */}

        <header className="th-navbar">
          <button type="button" className="th-back-button" onClick={goToHub}>
            <TreasureIcon name="back" size={18} />
            Back to Hub
          </button>

          <button type="button" className="th-brand" onClick={goToHub}>
            Arcade<span>Hub</span>
          </button>
        </header>

        {/* PAGE HEADER */}

        <section className="th-page-header">
          <div>
            <span className="th-eyebrow">Game 03 / Puzzle</span>

            <h1>Treasure Hunt</h1>

            <p>
              Explore the board, follow the clues and uncover hidden treasures.
            </p>
          </div>

          <div className="th-header-icon">
            <TreasureIcon name="gem" size={36} />
          </div>
        </section>

        {/* ======================================
            INTRODUCTION
        ====================================== */}

        {stage === "intro" && (
          <section className="th-intro">
            <div className="th-intro-banner">
              <div className="th-intro-text">
                <span>Strategy & Exploration</span>

                <h2>Discover what lies beneath.</h2>

                <p>
                  Hidden treasures are scattered across the board. Use the clues
                  wisely and find every treasure before your attempts run out.
                </p>
              </div>

              <div className="th-intro-art" aria-hidden="true">
                <div className="th-art-tile">?</div>

                <div className="th-art-tile">2</div>

                <div className="th-art-tile">?</div>

                <div className="th-art-tile art-gem">
                  <TreasureIcon name="gem" size={38} />
                </div>

                <div className="th-art-tile">?</div>

                <div className="th-art-tile">1</div>

                <div className="th-art-tile">?</div>

                <div className="th-art-tile">?</div>

                <div className="th-art-tile art-gem">
                  <TreasureIcon name="gem" size={38} />
                </div>
              </div>
            </div>

            <div className="th-intro-body">
              {/* DIFFICULTY SELECTION */}

              <div className="th-section-heading">
                <h3>Select Difficulty</h3>

                <p>Choose the size of your exploration board.</p>
              </div>

              <div className="th-difficulty-grid">
                {Object.entries(DIFFICULTIES).map(([key, item]) => (
                  <button
                    type="button"
                    key={key}
                    className={`th-difficulty-card ${
                      difficulty === key ? "selected" : ""
                    }`}
                    aria-pressed={difficulty === key}
                    onClick={() => setDifficulty(key)}
                  >
                    <div className="th-difficulty-top">
                      <span className={`th-level-dot level-${key}`} />

                      {difficulty === key && (
                        <TreasureIcon name="check" size={20} />
                      )}
                    </div>

                    <strong>{item.label}</strong>

                    <span className="th-difficulty-size">
                      {item.size} × {item.size} Board
                    </span>

                    <p>
                      {item.treasures} treasures
                      {" · "}
                      {item.attempts} attempts
                    </p>
                  </button>
                ))}
              </div>

              {/* HOW TO PLAY */}

              <div className="th-rules">
                <h3>How to play</h3>

                <ul>
                  <li>
                    <TreasureIcon name="check" size={17} />
                    Select a hidden tile to explore it.
                  </li>

                  <li>
                    <TreasureIcon name="check" size={17} />
                    Each tile costs one attempt.
                  </li>

                  <li>
                    <TreasureIcon name="check" size={17} />
                    Each treasure earns 100 points.
                  </li>

                  <li>
                    <TreasureIcon name="check" size={17} />
                    Numbers indicate treasures in adjacent tiles, including
                    diagonals and treasures already found.
                  </li>

                  <li>
                    <TreasureIcon name="check" size={17} />
                    Find every treasure before running out of attempts.
                  </li>

                  <li>
                    <TreasureIcon name="check" size={17} />
                    Earn 20 bonus points per unused attempt when you win.
                  </li>
                </ul>
              </div>

              {/* PERSONAL BEST */}

              <div className="th-best-summary">
                <div className="th-best-icon">
                  <TreasureIcon name="trophy" size={23} />
                </div>

                <div>
                  <strong>{config.label} Personal Best</strong>

                  <p>
                    {personalBest > 0
                      ? `${personalBest.toLocaleString()} points`
                      : "No high score recorded yet."}
                  </p>
                </div>
              </div>

              <div className="th-intro-actions">
                <button
                  type="button"
                  className="th-primary-button"
                  onClick={startGame}
                >
                  Start Exploration
                  <TreasureIcon name="arrow" size={18} />
                </button>

                <span>A new board is generated every round.</span>
              </div>
            </div>
          </section>
        )}

        {/* ======================================
            ACTIVE GAME
        ====================================== */}

        {round && (
          <>
            {/* STATISTICS */}

            <section className="th-statistics">
              <TreasureStat
                label="Treasures Found"
                value={`${round.found} / ${config.treasures}`}
                icon="gem"
              />

              <TreasureStat
                label="Attempts Left"
                value={String(round.attempts).padStart(2, "0")}
                icon="target"
              />

              <TreasureStat
                label="Score"
                value={round.score.toLocaleString()}
                icon="trophy"
              />
            </section>

            {/* PROGRESS */}

            <section className="th-progress-section">
              <div className="th-progress-heading">
                <span>Treasure Progress</span>

                <strong>{progressPercentage}%</strong>
              </div>

              <div
                className="th-progress-track"
                role="progressbar"
                aria-label="Treasure hunt progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercentage}
              >
                <div
                  className="th-progress-fill"
                  style={{
                    width: `${progressPercentage}%`,
                  }}
                />
              </div>
            </section>

            {/* GAME BOARD */}

            <section className="th-game-panel">
              <div className="th-board-header">
                <div>
                  <h2>Exploration Board</h2>

                  <p>
                    {finished
                      ? "Review your completed board."
                      : "Select a tile to explore."}
                  </p>
                </div>

                <span className="th-board-difficulty">
                  {config.label}
                  {" · "}
                  {config.size} × {config.size}
                </span>
              </div>

              <div
                className={`th-board board-${difficulty}`}
                style={{
                  "--board-columns": config.size,
                }}
              >
                {Array.from(
                  {
                    length: config.size * config.size,
                  },
                  (_, index) => (
                    <TreasureTile
                      key={index}
                      index={index}
                      size={config.size}
                      treasures={round.treasures}
                      revealed={round.revealed}
                      finished={finished}
                      onClick={() => revealTile(index)}
                    />
                  ),
                )}
              </div>

              {/* BOARD LEGEND */}

              <div className="th-legend">
                <div className="th-legend-item">
                  <span className="legend-hidden" />
                  Unexplored
                </div>

                <div className="th-legend-item">
                  <span className="legend-clue" />
                  Clue
                </div>

                <div className="th-legend-item">
                  <span className="legend-treasure" />
                  Treasure
                </div>

                {stage === "lost" && (
                  <div className="th-legend-item">
                    <span className="legend-missed" />
                    Missed treasure
                  </div>
                )}
              </div>

              {/* GAME FEEDBACK */}

              <div
                className={`th-feedback feedback-${round.feedback.type}`}
                role="status"
              >
                <TreasureIcon
                  name={
                    round.feedback.type === "success"
                      ? "check"
                      : round.feedback.type === "incorrect"
                        ? "close"
                        : "info"
                  }
                  size={20}
                />

                <span>{round.feedback.message}</span>
              </div>

              {/* GAME CONTROLS */}

              <div className="th-board-footer">
                <div className="th-board-accuracy">
                  Discovery Rate
                  <strong>{accuracy}%</strong>
                </div>

                <div className="th-board-actions">
                  <button
                    type="button"
                    className="th-secondary-button"
                    onClick={returnToSettings}
                  >
                    <TreasureIcon name="settings" size={17} />
                    Difficulty
                  </button>

                  <button
                    type="button"
                    className="th-secondary-button"
                    onClick={startGame}
                  >
                    <TreasureIcon name="reset" size={17} />
                    Restart
                  </button>
                </div>
              </div>
            </section>

            {/* PLAYING TIP */}

            {!finished && (
              <div className="th-game-tip">
                <TreasureIcon name="map" size={22} />

                <p>
                  <strong>Exploration tip:</strong> A tile showing 0 has no
                  adjacent treasures. A higher number indicates more treasures
                  nearby. Remember to account for treasures you have already
                  discovered.
                </p>
              </div>
            )}
          </>
        )}

        {/* ======================================
            RESULTS SCREEN
        ====================================== */}

        {round && finished && (
          <section className="th-results">
            <div className="th-results-header">
              <div
                className={`th-result-icon ${
                  hasWon ? "result-win" : "result-loss"
                }`}
              >
                <TreasureIcon name={hasWon ? "trophy" : "map"} size={46} />
              </div>

              <span className="th-eyebrow">
                {hasWon ? "Challenge Completed" : "Exploration Finished"}
              </span>

              <h2>{hasWon ? "Treasure master!" : "Out of attempts!"}</h2>

              <p>
                {hasWon
                  ? "You successfully discovered every hidden treasure on the board."
                  : `You discovered ${round.found} of ${config.treasures} treasures. Review the board and try again.`}
              </p>

              {round.newBest && (
                <div className="th-new-best">
                  <TreasureIcon name="trophy" size={18} />
                  New Personal Best
                </div>
              )}

              <div className="th-final-score">
                <span>Final Score</span>

                <strong>{round.score.toLocaleString()}</strong>

                <span>Points</span>
              </div>
            </div>

            {/* RESULT STATISTICS */}

            <div className="th-result-statistics">
              <TreasureStat
                label="Treasures Found"
                value={`${round.found} / ${config.treasures}`}
                icon="gem"
              />

              <TreasureStat
                label="Attempts Used"
                value={attemptsUsed}
                icon="target"
              />

              <TreasureStat
                label="Discovery Rate"
                value={`${accuracy}%`}
                icon="search"
              />
            </div>

            {/* SCORE BREAKDOWN */}

            <div className="th-performance">
              <h3>Score Breakdown</h3>

              <div className="th-performance-row">
                <span>Difficulty</span>
                <strong>{config.label}</strong>
              </div>

              <div className="th-performance-row">
                <span>Treasure points</span>

                <strong>{round.found * POINTS_PER_TREASURE}</strong>
              </div>

              <div className="th-performance-row">
                <span>Remaining attempts</span>
                <strong>{round.attempts}</strong>
              </div>

              <div className="th-performance-row">
                <span>Completion bonus</span>

                <strong className="th-bonus-value">+{round.bonus}</strong>
              </div>

              <div className="th-performance-row">
                <span>Personal best</span>

                <strong>{personalBest.toLocaleString()}</strong>
              </div>

              <div className="th-performance-row th-total-row">
                <span>Total Score</span>

                <strong>{round.score.toLocaleString()}</strong>
              </div>
            </div>

            {/* RESULT ACTIONS */}

            <div className="th-result-actions">
              <button
                type="button"
                className="th-primary-button"
                onClick={startGame}
              >
                <TreasureIcon name="reset" size={18} />
                Play Again
              </button>

              <button
                type="button"
                className="th-secondary-button"
                onClick={returnToSettings}
              >
                Change Difficulty
              </button>

              <button
                type="button"
                className="th-secondary-button"
                onClick={goToHub}
              >
                Back to Hub
                <TreasureIcon name="arrow" size={18} />
              </button>
            </div>
          </section>
        )}

        {/* FOOTER */}

        <footer className="th-footer">
          <span>© {new Date().getFullYear()} ArcadeHub</span>

          <span>Treasure Hunt / Game 03</span>
        </footer>
      </div>
    </main>
  );
}
