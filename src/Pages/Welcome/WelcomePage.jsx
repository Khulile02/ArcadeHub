import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./welcome.css";

const features = [
  {
    icon: "gamepad",
    title: "Play Games",
    description: "Explore interactive gaming challenges.",
  },
  {
    icon: "trophy",
    title: "Challenge Yourself",
    description: "Test your skills and improve your performance.",
  },
  {
    icon: "zap",
    title: "Instant Access",
    description: "Start playing directly in your browser.",
  },
];

function ArcadeIcon({ name }) {
  const paths = {
    gamepad: (
      <>
        <rect x="2" y="6" width="20" height="12" rx="5" />
        <path d="M6 12h6M9 9v6M16 10h.01M19 14h.01" />
      </>
    ),
    trophy: (
      <>
        <path d="M8 21h8M12 17v4" />
        <path d="M7 3h10v7a5 5 0 0 1-10 0V3Z" />
        <path d="M7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4" />
      </>
    ),
    zap: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z" />,
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default function WelcomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const handleStart = () => {
    navigate("/hub");
  };

  return (
    <main className="arcade-welcome">
      <div className="arcade-background" aria-hidden="true">
        <div className="arcade-glow glow-one" />
        <div className="arcade-glow glow-two" />
        <div className="arcade-grid" />
      </div>

      <div className="arcade-welcome-content">
        {/* Navigation */}

        <header className="welcome-navbar">
          <div className="arcade-brand">
            <div className="arcade-brand-icon">
              <ArcadeIcon name="gamepad" />
            </div>

            <span>
              Arcade<span className="brand-accent">Hub</span>
            </span>
          </div>

          <div className="arcade-availability">
            <span className="availability-dot" />
            Free to Play
          </div>
        </header>

        {/* Main welcome card */}

        <section className="arcade-welcome-card">
          <div className="arcade-illustration" aria-hidden="true">
            <div className="arcade-orbit orbit-outer" />
            <div className="arcade-orbit orbit-inner" />

            <span className="arcade-star star-one">+</span>
            <span className="arcade-star star-two">+</span>
            <span className="arcade-star star-three">+</span>
            <span className="arcade-star star-four">+</span>

            <div className="arcade-controller">
              <svg viewBox="0 0 240 130" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient
                    id="controller-gradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#5b21b6" />
                  </linearGradient>
                </defs>

                <path
                  d="M65 20
                     H175
                     Q205 20 214 54
                     L228 99
                     Q235 124 214 125
                     Q200 125 180 97
                     H60
                     Q40 125 26 125
                     Q5 124 12 99
                     L26 54
                     Q35 20 65 20Z"
                  fill="url(#controller-gradient)"
                  stroke="#c4b5fd"
                  strokeWidth="2"
                />

                <rect
                  x="53"
                  y="39"
                  width="15"
                  height="44"
                  rx="4"
                  fill="#17112f"
                />

                <rect
                  x="38"
                  y="54"
                  width="45"
                  height="15"
                  rx="4"
                  fill="#17112f"
                />

                <circle cx="177" cy="43" r="8" fill="#ddd6fe" />
                <circle cx="160" cy="60" r="8" fill="#38bdf8" />
                <circle cx="194" cy="60" r="8" fill="#f472b6" />
                <circle cx="177" cy="77" r="8" fill="#86efac" />

                <rect
                  x="103"
                  y="60"
                  width="12"
                  height="6"
                  rx="3"
                  fill="#ddd6fe"
                />

                <rect
                  x="124"
                  y="60"
                  width="12"
                  height="6"
                  rx="3"
                  fill="#ddd6fe"
                />
              </svg>
            </div>
          </div>

          {/* Welcome content */}

          <div className="arcade-introduction">
            <span className="arcade-eyebrow">The Ultimate Browser Arcade</span>

            <h1 className="arcade-welcome-title">
              Play. Compete.
              <br />
              <span>Repeat.</span>
            </h1>

            <p className="arcade-welcome-description">
              Your next challenge is one click away. Discover interactive games,
              sharpen your skills and enjoy a collection of browser-based gaming
              experiences.
            </p>
          </div>

          {/* Platform features */}

          <div className="arcade-features">
            {features.map((feature) => (
              <article className="arcade-feature-card" key={feature.title}>
                <div className="arcade-feature-icon">
                  <ArcadeIcon name={feature.icon} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>
              </article>
            ))}
          </div>

          {/* Start button */}

          <div className="arcade-action">
            <button
              type="button"
              className="arcade-start-button"
              onClick={handleStart}
            >
              <ArcadeIcon name="gamepad" />

              <span>Enter the Arcade</span>

              <span className="arcade-button-arrow">→</span>
            </button>

            <p className="arcade-action-note">
              No account required
              <span>•</span>
              Play anytime
              <span>•</span>
              Free access
            </p>
          </div>
        </section>

        {/* Footer */}

        <footer className="arcade-welcome-footer">
          <span>© {new Date().getFullYear()} ArcadeHub</span>

          <span>Built for players. Powered by React.</span>
        </footer>
      </div>
    </main>
  );
}
