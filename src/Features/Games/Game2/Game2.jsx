import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { markGame2Done } from "../../../App/State/ProgressStore";

import "./Game2.css";

// ==========================================
// GAME CONFIGURATION
// ==========================================

const DIFFICULTIES = {
  easy: {
    label: "Easy",
    pairs: 6,
    columns: 4,
    description: "12 cards · 6 matching pairs",
  },

  medium: {
    label: "Medium",
    pairs: 8,
    columns: 4,
    description: "16 cards · 8 matching pairs",
  },

  hard: {
    label: "Hard",
    pairs: 12,
    columns: 6,
    description: "24 cards · 12 matching pairs",
  },
};

const SYMBOLS = [
  { symbol: "◆", name: "Diamond" },
  { symbol: "●", name: "Circle" },
  { symbol: "▲", name: "Triangle" },
  { symbol: "■", name: "Square" },
  { symbol: "★", name: "Star" },
  { symbol: "⬢", name: "Hexagon" },
  { symbol: "✚", name: "Cross" },
  { symbol: "☾", name: "Moon" },
  { symbol: "✦", name: "Spark" },
  { symbol: "♠", name: "Spade" },
  { symbol: "♣", name: "Club" },
  { symbol: "◎", name: "Ring" },
];

const STORAGE_KEY = "arcadehub-memory-best";

// ==========================================
// DECK GENERATION
// ==========================================

function shuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function generateDeck(pairCount) {
  const selectedSymbols = shuffle(SYMBOLS).slice(0, pairCount);

  const cards = selectedSymbols.flatMap((item, index) => [
    {
      id: `${index}-a`,
      ...item,
    },
    {
      id: `${index}-b`,
      ...item,
    },
  ]);

  return shuffle(cards);
}

// ==========================================
// TIMER FORMATTING
// ==========================================

function formatTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
    2,
    "0",
  )}`;
}

// ==========================================
// PERSONAL BEST STORAGE
// ==========================================

function loadBestScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

function saveBestScores(scores) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Game remains playable if storage is unavailable.
  }
}

// ==========================================
// ICON COMPONENT
// ==========================================

function MemoryIcon({ name, size = 24 }) {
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

    layers: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5" />
        <path d="m3 16 9 5 9-5" />
      </>
    ),

    cards: (
      <>
        <rect x="4" y="3" width="12" height="16" rx="2" />
        <path d="M19 6h1v15H8" />
        <path d="M8 8h4M8 12h4" />
      </>
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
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

    reset: (
      <>
        <path d="M3 12a9 9 0 1 1 3 7" />
        <path d="M3 4v8h8" />
      </>
    ),

    mouse: (
      <>
        <rect x="6" y="3" width="12" height="18" rx="6" />
        <path d="M12 3v6" />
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
// STATISTIC CARD
// ==========================================

function MemoryStat({ label, value, icon }) {
  return (
    <article className="mm-stat-card">
      <div className="mm-stat-icon">
        <MemoryIcon name={icon} size={22} />
      </div>

      <div className="mm-stat-content">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

// ==========================================
// INDIVIDUAL MEMORY CARD
// ==========================================

function MemoryCard({ card, index, isFlipped, isMatched, disabled, onClick }) {
  return (
    <button
      type="button"
      className={`mm-card ${
        isFlipped ? "is-flipped" : ""
      } ${isMatched ? "is-matched" : ""}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={
        isMatched
          ? `Card ${index + 1}: ${card.name}, matched`
          : isFlipped
            ? `Card ${index + 1}: ${card.name}`
            : `Reveal card ${index + 1}`
      }
    >
      <div className="mm-card-inner" aria-hidden="true">
        {/* Hidden side */}

        <div className="mm-card-face mm-card-back">
          <MemoryIcon name="layers" size={30} />

          <span className="mm-card-corner">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        {/* Revealed side */}

        <div className="mm-card-face mm-card-front">
          <span className="mm-card-symbol">{card.symbol}</span>

          {isMatched && (
            <span className="mm-card-match-icon">
              <MemoryIcon name="check" size={15} />
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

// ==========================================
// MAIN GAME COMPONENT
// ==========================================

export default function Game2() {
  const navigate = useNavigate();

  // Game stages: intro | playing | finished

  const [stage, setStage] = useState("intro");
  const [difficulty, setDifficulty] = useState("medium");

  const [deck, setDeck] = useState([]);
  const [openedCards, setOpenedCards] = useState([]);
  const [matchedCards, setMatchedCards] = useState([]);

  const [moves, setMoves] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [startedAt, setStartedAt] = useState(null);

  const [feedback, setFeedback] = useState({
    type: "neutral",
    message: "Select any card to begin.",
  });

  const [bestScores, setBestScores] = useState(loadBestScores);

  const [newBest, setNewBest] = useState(false);

  // ==========================================
  // DERIVED VALUES
  // ==========================================

  const config = DIFFICULTIES[difficulty];

  const matchedPairs = matchedCards.length / 2;

  const progressPercentage = Math.round((matchedPairs / config.pairs) * 100);

  const accuracy = moves > 0 ? Math.round((matchedPairs / moves) * 100) : 0;

  const boardLocked = openedCards.length === 2;

  const personalBest = bestScores[difficulty];

  // ==========================================
  // INITIAL PAGE SCROLL
  // ==========================================

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }, []);

  // ==========================================
  // GAME TIMER
  // ==========================================

  useEffect(() => {
    if (stage !== "playing" || startedAt === null) {
      return;
    }

    const timer = window.setInterval(() => {
      setElapsedTime(Date.now() - startedAt);
    }, 250);

    return () => window.clearInterval(timer);
  }, [stage, startedAt]);

  // ==========================================
  // FLIP INCORRECT CARDS BACK
  // ==========================================

  useEffect(() => {
    if (stage !== "playing" || openedCards.length !== 2) {
      return;
    }

    const timer = window.setTimeout(() => {
      setOpenedCards([]);

      setFeedback({
        type: "neutral",
        message: "Keep looking for matching pairs.",
      });
    }, 900);

    return () => window.clearTimeout(timer);
  }, [openedCards, stage]);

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
    setDeck(generateDeck(config.pairs));
    setOpenedCards([]);
    setMatchedCards([]);

    setMoves(0);
    setElapsedTime(0);
    setStartedAt(Date.now());

    setNewBest(false);

    setFeedback({
      type: "neutral",
      message: "Select any card to begin.",
    });

    setStage("playing");

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  // ==========================================
  // CHANGE DIFFICULTY
  // ==========================================

  function returnToSettings() {
    setStage("intro");
    setOpenedCards([]);
    setMatchedCards([]);
    setDeck([]);
    setMoves(0);
    setElapsedTime(0);
    setStartedAt(null);
    setNewBest(false);

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  // ==========================================
  // FINISH GAME
  // ==========================================

  function completeGame(finalMoves) {
    const finalTime = Date.now() - startedAt;

    setElapsedTime(finalTime);

    const previousBest = bestScores[difficulty];

    const isNewBest =
      !previousBest ||
      finalMoves < previousBest.moves ||
      (finalMoves === previousBest.moves && finalTime < previousBest.time);

    if (isNewBest) {
      const updatedScores = {
        ...bestScores,
        [difficulty]: {
          moves: finalMoves,
          time: finalTime,
        },
      };

      setBestScores(updatedScores);
      saveBestScores(updatedScores);
      setNewBest(true);
    }

    // Record completion without unlocking other games.

    markGame2Done();

    setStage("finished");

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  // ==========================================
  // CARD MATCHING LOGIC
  // ==========================================

  function handleCardClick(index) {
    if (
      stage !== "playing" ||
      boardLocked ||
      matchedCards.includes(index) ||
      openedCards.includes(index)
    ) {
      return;
    }

    // First card selected

    if (openedCards.length === 0) {
      setOpenedCards([index]);

      setFeedback({
        type: "neutral",
        message: "Select another card to find a match.",
      });

      return;
    }

    // Second card selected

    const firstIndex = openedCards[0];

    const firstCard = deck[firstIndex];
    const secondCard = deck[index];

    const nextMoves = moves + 1;

    setMoves(nextMoves);

    // Correct match

    if (firstCard.symbol === secondCard.symbol) {
      const nextMatchedCards = [...matchedCards, firstIndex, index];

      setMatchedCards(nextMatchedCards);
      setOpenedCards([]);

      setFeedback({
        type: "success",
        message: "Match found! Keep going.",
      });

      if (nextMatchedCards.length === deck.length) {
        completeGame(nextMoves);
      }

      return;
    }

    // Incorrect match

    setOpenedCards([firstIndex, index]);

    setFeedback({
      type: "incorrect",
      message: "Not a match. Try remembering their positions.",
    });
  }

  return (
    <main className="arcade-memory">
      <div className="mm-layout">
        {/* ==========================================
            NAVIGATION
        ========================================== */}

        <header className="mm-navbar">
          <button type="button" className="mm-back-button" onClick={goToHub}>
            <MemoryIcon name="back" size={18} />
            Back to Hub
          </button>

          <button type="button" className="mm-brand" onClick={goToHub}>
            Arcade<span>Hub</span>
          </button>
        </header>

        {/* ==========================================
            PAGE HEADER
        ========================================== */}

        <section className="mm-page-header">
          <div>
            <span className="mm-eyebrow">Game 02 / Puzzle</span>

            <h1>Memory Match</h1>

            <p>
              Train your memory and find matching pairs in as few moves as
              possible.
            </p>
          </div>

          <div className="mm-header-icon">
            <MemoryIcon name="layers" size={35} />
          </div>
        </section>

        {/* ==========================================
            INTRODUCTION AND DIFFICULTY
        ========================================== */}

        {stage === "intro" && (
          <section className="mm-intro">
            <div className="mm-intro-banner">
              <div className="mm-intro-text">
                <span>Memory & Concentration</span>

                <h2>How good is your memory?</h2>

                <p>
                  Flip hidden cards, remember their positions and discover every
                  matching pair on the board.
                </p>
              </div>

              <div className="mm-intro-art" aria-hidden="true">
                <div className="mm-art-card art-one">◆</div>

                <div className="mm-art-card art-two">
                  <MemoryIcon name="layers" size={42} />
                </div>

                <div className="mm-art-card art-three">◆</div>
              </div>
            </div>

            <div className="mm-intro-body">
              <div className="mm-section-heading">
                <h3>Select Difficulty</h3>

                <p>Choose a board size that suits your experience.</p>
              </div>

              <div className="mm-difficulty-grid">
                {Object.entries(DIFFICULTIES).map(([key, item]) => (
                  <button
                    type="button"
                    key={key}
                    className={`mm-difficulty-card ${
                      difficulty === key ? "selected" : ""
                    }`}
                    onClick={() => setDifficulty(key)}
                    aria-pressed={difficulty === key}
                  >
                    <div className="mm-difficulty-top">
                      <span
                        className={`mm-difficulty-indicator level-${key}`}
                      />

                      {difficulty === key && (
                        <MemoryIcon name="check" size={19} />
                      )}
                    </div>

                    <strong>{item.label}</strong>

                    <p>{item.description}</p>
                  </button>
                ))}
              </div>

              {/* Instructions */}

              <div className="mm-rules">
                <h3>How to play</h3>

                <ul>
                  <li>
                    <MemoryIcon name="check" size={17} />
                    Reveal two cards at a time.
                  </li>

                  <li>
                    <MemoryIcon name="check" size={17} />
                    Matching cards remain face up.
                  </li>

                  <li>
                    <MemoryIcon name="check" size={17} />
                    Incorrect matches flip back automatically.
                  </li>

                  <li>
                    <MemoryIcon name="check" size={17} />
                    Find every matching pair to complete the challenge.
                  </li>

                  <li>
                    <MemoryIcon name="check" size={17} />
                    Try to finish with the fewest moves.
                  </li>
                </ul>
              </div>

              {/* Personal Best */}

              {personalBest && (
                <div className="mm-best-summary">
                  <div className="mm-best-icon">
                    <MemoryIcon name="trophy" size={23} />
                  </div>

                  <div>
                    <strong>Your {config.label} Personal Best</strong>

                    <p>
                      {personalBest.moves} moves ·{" "}
                      {formatTime(personalBest.time)}
                    </p>
                  </div>
                </div>
              )}

              <div className="mm-intro-actions">
                <button
                  type="button"
                  className="mm-primary-button"
                  onClick={startGame}
                >
                  Start Challenge
                  <MemoryIcon name="arrow" size={18} />
                </button>

                <span>Take your time and focus on accuracy.</span>
              </div>
            </div>
          </section>
        )}

        {/* ==========================================
            ACTIVE GAME
        ========================================== */}

        {stage === "playing" && (
          <>
            {/* Statistics */}

            <section className="mm-statistics">
              <MemoryStat
                label="Moves"
                value={String(moves).padStart(2, "0")}
                icon="mouse"
              />

              <MemoryStat
                label="Matched Pairs"
                value={`${matchedPairs} / ${config.pairs}`}
                icon="layers"
              />

              <MemoryStat
                label="Time Elapsed"
                value={formatTime(elapsedTime)}
                icon="clock"
              />
            </section>

            {/* Progress Bar */}

            <section className="mm-progress-section">
              <div className="mm-progress-heading">
                <span>Matching Progress</span>

                <strong>{progressPercentage}%</strong>
              </div>

              <div
                className="mm-progress-track"
                role="progressbar"
                aria-label="Matching progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercentage}
              >
                <div
                  className="mm-progress-fill"
                  style={{
                    width: `${progressPercentage}%`,
                  }}
                />
              </div>
            </section>

            {/* Game Board */}

            <section className="mm-game-panel">
              <div className="mm-board-header">
                <div>
                  <h2>Game Board</h2>

                  <p>Find all {config.pairs} matching pairs.</p>
                </div>

                <span className="mm-board-difficulty">
                  {config.label} · {deck.length} cards
                </span>
              </div>

              <div
                className={`mm-board board-${difficulty}`}
                style={{
                  "--board-columns": config.columns,
                }}
              >
                {deck.map((card, index) => {
                  const isMatched = matchedCards.includes(index);

                  const isFlipped = openedCards.includes(index) || isMatched;

                  return (
                    <MemoryCard
                      key={card.id}
                      card={card}
                      index={index}
                      isFlipped={isFlipped}
                      isMatched={isMatched}
                      disabled={boardLocked || isMatched || isFlipped}
                      onClick={() => handleCardClick(index)}
                    />
                  );
                })}
              </div>

              {/* Feedback */}

              <div
                className={`mm-feedback feedback-${feedback.type}`}
                role="status"
              >
                <MemoryIcon
                  name={feedback.type === "success" ? "check" : "target"}
                  size={19}
                />

                <span>{feedback.message}</span>
              </div>

              {/* Game Controls */}

              <div className="mm-board-footer">
                <div className="mm-accuracy">
                  Match Accuracy
                  <strong>{accuracy}%</strong>
                </div>

                <div className="mm-board-actions">
                  <button
                    type="button"
                    className="mm-secondary-button"
                    onClick={returnToSettings}
                  >
                    <MemoryIcon name="settings" size={17} />
                    Difficulty
                  </button>

                  <button
                    type="button"
                    className="mm-secondary-button"
                    onClick={startGame}
                  >
                    <MemoryIcon name="reset" size={17} />
                    Restart
                  </button>
                </div>
              </div>
            </section>

            <div className="mm-game-tip">
              <MemoryIcon name="target" size={19} />

              <p>
                <strong>Playing tip:</strong> Try remembering the positions of
                previously revealed cards instead of guessing randomly.
              </p>
            </div>
          </>
        )}

        {/* ==========================================
            RESULTS SCREEN
        ========================================== */}

        {stage === "finished" && (
          <section className="mm-results">
            <div className="mm-results-header">
              <div className="mm-result-icon">
                <MemoryIcon name="trophy" size={45} />
              </div>

              <span className="mm-eyebrow">Challenge Completed</span>

              <h2>Excellent memory!</h2>

              <p>
                You successfully matched all {config.pairs} pairs on{" "}
                {config.label.toLowerCase()} difficulty.
              </p>

              {newBest && (
                <div className="mm-new-best">
                  <MemoryIcon name="trophy" size={17} />
                  New Personal Best
                </div>
              )}
            </div>

            {/* Result Statistics */}

            <div className="mm-result-statistics">
              <MemoryStat label="Total Moves" value={moves} icon="mouse" />

              <MemoryStat
                label="Completion Time"
                value={formatTime(elapsedTime)}
                icon="clock"
              />

              <MemoryStat
                label="Accuracy"
                value={`${accuracy}%`}
                icon="target"
              />
            </div>

            {/* Performance Breakdown */}

            <div className="mm-performance">
              <h3>Performance Summary</h3>

              <div className="mm-performance-row">
                <span>Difficulty</span>

                <strong>{config.label}</strong>
              </div>

              <div className="mm-performance-row">
                <span>Matched pairs</span>

                <strong>
                  {matchedPairs} / {config.pairs}
                </strong>
              </div>

              <div className="mm-performance-row">
                <span>Minimum possible moves</span>

                <strong>{config.pairs}</strong>
              </div>

              <div className="mm-performance-row">
                <span>Incorrect matches</span>

                <strong>{moves - matchedPairs}</strong>
              </div>

              <div className="mm-performance-row">
                <span>Personal best</span>

                <strong>
                  {personalBest ? `${personalBest.moves} moves` : "—"}
                </strong>
              </div>
            </div>

            {/* Result Actions */}

            <div className="mm-result-actions">
              <button
                type="button"
                className="mm-primary-button"
                onClick={startGame}
              >
                <MemoryIcon name="reset" size={18} />
                Play Again
              </button>

              <button
                type="button"
                className="mm-secondary-button"
                onClick={returnToSettings}
              >
                Change Difficulty
              </button>

              <button
                type="button"
                className="mm-secondary-button"
                onClick={goToHub}
              >
                Back to Hub
                <MemoryIcon name="arrow" size={18} />
              </button>
            </div>
          </section>
        )}

        {/* ==========================================
            FOOTER
        ========================================== */}

        <footer className="mm-footer">
          <span>© {new Date().getFullYear()} ArcadeHub</span>

          <span>Memory Match / Game 02</span>
        </footer>
      </div>
    </main>
  );
}
