import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getProgress, resetProgress } from "../../App/State/ProgressStore";

import {
  hasCompletedSnake,
  clearSnakeBestScores,
} from "../../Features/Games/Game4/snakeStorage";

import "./Hub.css";

// ==========================================
// GAME COLLECTION
// ==========================================

const GAMES = [
  {
    id: "game1",
    title: "Trivia Challenge",
    category: "Trivia",
    description:
      "Put your general knowledge to the test with a series of challenging questions.",
    difficulty: "Medium",
    route: "/game1",
    icon: "brain",
    theme: "blue",
    progressKey: "game1Done",
    available: true,
  },
  {
    id: "game2",
    title: "Memory Match",
    category: "Puzzle",
    description: "Challenge your memory by finding and matching hidden pairs.",
    difficulty: "Easy",
    route: "/game2",
    icon: "memory",
    theme: "green",
    progressKey: "game2Done",
    available: true,
  },
  {
    id: "game3",
    title: "Treasure Hunt",
    category: "Puzzle",
    description:
      "Explore the board, follow the clues and discover hidden treasures.",
    difficulty: "Medium",
    route: "/game3",
    icon: "target",
    theme: "blue",
    progressKey: "game3Done",
    available: true,
  },
  {
    id: "game4",
    title: "Snake",
    category: "Arcade",
    description:
      "Control your snake, collect food and survive for as long as possible.",
    difficulty: "Medium",
    route: "/game4",
    icon: "snake",
    theme: "green",
    progressKey: "game4Done",
    available: true,
  },
];

const CATEGORIES = ["All Games", "Trivia", "Puzzle", "Arcade"];

// ==========================================
// READ GAME PROGRESS
// ==========================================

function readHubProgress() {
  return {
    ...(getProgress() || {}),
    game4Done: hasCompletedSnake(),
  };
}

// ==========================================
// REUSABLE ICONS
// ==========================================

function HubIcon({ name, size = 24 }) {
  const icons = {
    gamepad: (
      <>
        <rect x="2" y="6" width="20" height="12" rx="5" />
        <path d="M6 12h6M9 9v6M16 10h.01M19 14h.01" />
      </>
    ),

    brain: (
      <>
        <path d="M12 18V5" />
        <path d="M12 5a3 3 0 0 0-6 0v2" />
        <path d="M6 7a4 4 0 0 0-2 7" />
        <path d="M4 14a4 4 0 0 0 5 5" />
        <path d="M9 19a3 3 0 0 0 3-3" />
        <path d="M12 5a3 3 0 0 1 6 0v2" />
        <path d="M18 7a4 4 0 0 1 2 7" />
        <path d="M20 14a4 4 0 0 1-5 5" />
        <path d="M15 19a3 3 0 0 1-3-3" />
        <path d="M6 11h3M15 11h3" />
      </>
    ),

    memory: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
        <rect x="13" y="13" width="8" height="8" rx="2" />
        <path d="M5.5 7h3M15.5 17h3" />
      </>
    ),

    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),

    snake: (
      <>
        <path d="M4 20v-6h8V5h7" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="20" cy="4" r="0.8" fill="currentColor" />
        <circle cx="20" cy="6" r="0.8" fill="currentColor" />
        <circle cx="19" cy="17" r="2" />
      </>
    ),

    trophy: (
      <>
        <path d="M8 21h8M12 17v4" />
        <path d="M7 3h10v7a5 5 0 0 1-10 0V3Z" />
        <path d="M7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4" />
      </>
    ),

    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 14 4-4 4 4 5-7" />
      </>
    ),

    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),

    reset: (
      <>
        <path d="M3 12a9 9 0 1 1 3 6.7" />
        <path d="M3 4v8h8" />
      </>
    ),

    check: <path d="m5 12 4 4L19 6" />,

    arrow: (
      <>
        <path d="M4 12h16" />
        <path d="m14 6 6 6-6 6" />
      </>
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v12h14V9" />
        <path d="M9 21v-8h6v8" />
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

function StatCard({ title, value, icon, description }) {
  return (
    <article className="hub-stat-card">
      <div className="hub-stat-icon">
        <HubIcon name={icon} size={23} />
      </div>

      <div className="hub-stat-content">
        <p className="hub-stat-label">{title}</p>

        <strong className="hub-stat-value">{value}</strong>

        <span className="hub-stat-description">{description}</span>
      </div>
    </article>
  );
}

// ==========================================
// GAME CARD
// ==========================================

function GameCard({ game, completed, onPlay }) {
  return (
    <article className="hub-game-card">
      <div className={`hub-game-cover theme-${game.theme}`}>
        <div className="hub-cover-pattern" />

        <span className="hub-game-category">{game.category}</span>

        {completed && (
          <span className="hub-completed-label">
            <HubIcon name="check" size={14} />
            Completed
          </span>
        )}

        <div className="hub-game-illustration">
          <HubIcon name={game.icon} size={85} />
        </div>
      </div>

      <div className="hub-game-content">
        <div className="hub-game-heading">
          <h3>{game.title}</h3>

          {!game.available && (
            <span className="hub-upcoming-label">Upcoming</span>
          )}
        </div>

        <p className="hub-game-description">{game.description}</p>

        <div className="hub-game-meta">
          <span className="hub-game-mode">Single Player</span>

          <span className="hub-meta-divider" />

          <span
            className={`hub-difficulty difficulty-${game.difficulty.toLowerCase()}`}
          >
            <span className="hub-difficulty-dot" />
            {game.difficulty}
          </span>
        </div>

        <button
          type="button"
          className="hub-play-button"
          onClick={onPlay}
          disabled={!game.available}
        >
          <span>
            {!game.available
              ? "Coming Soon"
              : completed
                ? "Play Again"
                : "Play Game"}
          </span>

          <HubIcon name={!game.available ? "clock" : "arrow"} size={18} />
        </button>
      </div>
    </article>
  );
}

// ==========================================
// MAIN HUB PAGE
// ==========================================

export default function HubPage() {
  const navigate = useNavigate();

  const [progress, setProgress] = useState(readHubProgress);

  const [category, setCategory] = useState("All Games");
  const [search, setSearch] = useState("");

  // ==========================================
  // PAGE INITIALIZATION
  // ==========================================

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });

    function refreshProgress() {
      setProgress(readHubProgress());
    }

    window.addEventListener("focus", refreshProgress);
    window.addEventListener("storage", refreshProgress);

    return () => {
      window.removeEventListener("focus", refreshProgress);
      window.removeEventListener("storage", refreshProgress);
    };
  }, []);

  // ==========================================
  // GAME STATISTICS
  // ==========================================

  const availableGames = GAMES.filter((game) => game.available);

  const completedGames = availableGames.filter((game) =>
    Boolean(progress[game.progressKey]),
  ).length;

  const completionPercentage =
    availableGames.length > 0
      ? Math.round((completedGames / availableGames.length) * 100)
      : 0;

  const upcomingGames = GAMES.length - availableGames.length;

  // ==========================================
  // SEARCH AND FILTERING
  // ==========================================

  const searchTerm = search.trim().toLowerCase();

  const filteredGames = GAMES.filter((game) => {
    const matchesCategory =
      category === "All Games" || game.category === category;

    const matchesSearch =
      game.title.toLowerCase().includes(searchTerm) ||
      game.description.toLowerCase().includes(searchTerm) ||
      game.category.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  // ==========================================
  // RESET GAME PROGRESS AND HIGH SCORES
  // ==========================================

  function handleReset() {
    const confirmed = window.confirm(
      "Reset all game progress and personal best scores?",
    );

    if (!confirmed) return;

    resetProgress();
    clearSnakeBestScores();

    try {
      localStorage.removeItem("arcadehub-memory-best");
      localStorage.removeItem("arcadehub-treasure-best");
    } catch {
      // Storage may be unavailable.
    }

    setProgress(readHubProgress());
  }

  function handleClearFilters() {
    setSearch("");
    setCategory("All Games");
  }

  function openGame(game) {
    if (!game.available) return;

    navigate(game.route);
  }

  return (
    <main className="arcade-hub">
      <div className="hub-layout">
        {/* NAVIGATION */}

        <header className="hub-navbar">
          <button
            type="button"
            className="hub-brand"
            onClick={() => navigate("/")}
            aria-label="ArcadeHub home"
          >
            <div className="hub-brand-icon">
              <HubIcon name="gamepad" size={24} />
            </div>

            <span>
              Arcade
              <span className="hub-brand-accent">Hub</span>
            </span>
          </button>

          <nav className="hub-navigation" aria-label="Main navigation">
            <button
              type="button"
              className="hub-nav-link"
              onClick={() => navigate("/")}
            >
              <HubIcon name="home" size={17} />
              Home
            </button>

            <button
              type="button"
              className="hub-nav-link active"
              aria-current="page"
              onClick={() =>
                document.getElementById("hub-game-library")?.scrollIntoView({
                  behavior: "auto",
                })
              }
            >
              <HubIcon name="gamepad" size={18} />
              Game Library
            </button>
          </nav>

          <div className="hub-availability">
            <span className="hub-online-dot" />
            Free to Play
          </div>
        </header>

        {/* HERO SECTION */}

        <section className="hub-hero">
          <div className="hub-hero-content">
            <span className="hub-eyebrow">The Game Library</span>

            <h1>Find your next challenge.</h1>

            <p>
              Explore a collection of interactive games, put your skills to the
              test and play at your own pace.
            </p>

            <div className="hub-hero-info">
              <span>
                <HubIcon name="gamepad" size={18} />
                {availableGames.length} Playable Games
              </span>

              <span className="hub-hero-separator" />

              {upcomingGames > 0 ? (
                <span>
                  <HubIcon name="clock" size={17} />
                  {upcomingGames} Upcoming
                </span>
              ) : (
                <span>
                  <HubIcon name="check" size={17} />
                  All Games Available
                </span>
              )}
            </div>
          </div>

          <div className="hub-hero-art" aria-hidden="true">
            <div className="hub-art-circle circle-outer" />
            <div className="hub-art-circle circle-inner" />

            <div className="hub-art-card art-card-one">
              <HubIcon name="brain" size={36} />
            </div>

            <div className="hub-art-card art-card-two">
              <HubIcon name="memory" size={42} />
            </div>

            <div className="hub-art-card art-card-three">
              <HubIcon name="gamepad" size={65} />
            </div>
          </div>
        </section>

        {/* STATISTICS */}

        <section className="hub-statistics" aria-label="Game statistics">
          <StatCard
            title="Total Games"
            value={String(GAMES.length).padStart(2, "0")}
            icon="gamepad"
            description="In the collection"
          />

          <StatCard
            title="Games Completed"
            value={String(completedGames).padStart(2, "0")}
            icon="trophy"
            description={`Out of ${availableGames.length} playable games`}
          />

          <StatCard
            title="Overall Progress"
            value={`${completionPercentage}%`}
            icon="chart"
            description="Playable games completed"
          />
        </section>

        {/* PROGRESS BAR */}

        <section className="hub-progress-card">
          <div className="hub-progress-heading">
            <div>
              <h3>Your Progress</h3>

              <p>
                {completedGames} of {availableGames.length} available games
                completed
              </p>
            </div>

            <strong>{completionPercentage}%</strong>
          </div>

          <div
            className="hub-progress-track"
            role="progressbar"
            aria-label="Game completion progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completionPercentage}
          >
            <div
              className="hub-progress-fill"
              style={{
                width: `${completionPercentage}%`,
              }}
            />
          </div>
        </section>

        {/* GAME LIBRARY */}

        <section className="hub-library" id="hub-game-library">
          <div className="hub-section-heading">
            <div>
              <span className="hub-section-eyebrow">
                Explore the Collection
              </span>

              <h2>Game Library</h2>

              <p>Choose any game and start playing.</p>
            </div>

            <button
              type="button"
              className="hub-reset-button"
              onClick={handleReset}
            >
              <HubIcon name="reset" size={16} />
              Reset Progress
            </button>
          </div>

          {/* FILTERS AND SEARCH */}

          <div className="hub-toolbar">
            <div className="hub-filters" aria-label="Game categories">
              {CATEGORIES.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`hub-filter-button ${
                    category === item ? "selected" : ""
                  }`}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="hub-search">
              <HubIcon name="search" size={19} />

              <input
                type="search"
                placeholder="Search games..."
                aria-label="Search games"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="hub-results-count">
            Showing {filteredGames.length} of {GAMES.length} games
          </div>

          {/* GAME CARDS */}

          {filteredGames.length > 0 ? (
            <div className="hub-game-grid">
              {filteredGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  completed={Boolean(progress[game.progressKey])}
                  onPlay={() => openGame(game)}
                />
              ))}
            </div>
          ) : (
            <div className="hub-empty-state">
              <div className="hub-empty-icon">
                <HubIcon name="search" size={32} />
              </div>

              <h3>No games found</h3>

              <p>Try a different search or select another category.</p>

              <button type="button" onClick={handleClearFilters}>
                Clear Filters
              </button>
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="hub-footer">
          <div className="hub-footer-brand">
            <HubIcon name="gamepad" size={19} />

            <span>© {new Date().getFullYear()} ArcadeHub</span>
          </div>

          <span>Built for players. Powered by React.</span>
        </footer>
      </div>
    </main>
  );
}
