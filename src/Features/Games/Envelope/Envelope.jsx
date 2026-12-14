// src/Features/Envelope/Envelope.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Confetti from "react-confetti";

import { markEnvelopeDone } from "../../../App/State/ProgressStore";

import "./Envelope.css";

export default function Envelope() {
  const navigate = useNavigate();

  // ===== UI State =====
  const [opened, setOpened] = useState(false);
  const [typingIdx, setTypingIdx] = useState(0);
  const [showActions, setShowActions] = useState(false);

  const [accepted, setAccepted] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);

  const [noDodges, setNoDodges] = useState(0);
  const [noPos, setNoPos] = useState({ x: 50, y: 50 });

  const [popups, setPopups] = useState([]);
  const popupIdRef = useRef(0);

  // ✅ viewport size (still useful)
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  // ✅ NEW: full page height so confetti reaches the bottom
  const [pageHeight, setPageHeight] = useState(
    Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      window.innerHeight
    )
  );

  // ===== Romantic Message =====
  const message = useMemo(
    () =>
      [
        "Hi Sthandwa sami 💖 :)",
        "",
        "Now that you’ve reached this point… you’re too late to go back now 😌",
        "I hope you enjoyed the little games and surprises I made for you along the way.",
        "",
        "Here I want to take a few minutes to express how much you truly mean to me,",
        "and how deeply grateful I am to have you in my life.",
        "",
        "From the moment we met, you brought something into my world",
        "that I didn’t even know I was missing.",
        "",
        "A softness.",
        "A calm.",
        "A kind of happiness that feels safe.",
        "",
        "Your kindness, your laughter, your beautiful soul —",
        "they make me fall for you more every single day.",
        "",
        "I tell you how much I love you,",
        "but words can never fully capture the depth of what I feel for you.",
        "",
        "Still, I say it over and over again",
        "because it’s the simplest way I know how to try.",
        "",
        "You mean the world to me.",
        "",
        "And when I think about us…",
        "I don’t just think about the big moments.",
        "",
        "I think about the little things.",
        "",
        "The random laughs.",
        "The quiet talks.",
        "The way you look at me when you think I’m not paying attention.",
        "",
        "And the truth is…",
        "",
        "Someone who means as much to me as you do",
        "doesn’t deserve ordinary things.",
        "",
        "You don’t deserve ordinary love.",
        "You don’t deserve ordinary effort.",
        "You don’t deserve ordinary gestures.",
        "",
        "You deserve the best.",
        "",
        "So I intend to give you the best of me —",
        "my love,",
        "my effort,",
        "and my heart.",
        "",
        "I’d choose special moments with you",
        "rather than spending those special moments with anyone else.",
        "",
        "So here I am —",
        "being brave for a second to ask.",
        "",
        "Will you be my Valentine? 💖",
      ].join("\n"),
    []
  );

  const popupLines = [
    "No? That button looks fast 😅",
    "I respectfully reject your rejection ✨",
    "Plot twist: the NO button is shy 😭",
    "Try YES… it’s calm and well-behaved 💅",
    "The universe is nudging you toward YES 🌌",
  ];

  // ===== Window Resize Listener =====
  useEffect(() => {
    const updateSizes = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });

      // ✅ recalc full page height (for confetti coverage)
      const fullHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        window.innerHeight
      );
      setPageHeight(fullHeight);
    };

    window.addEventListener("resize", updateSizes);
    return () => window.removeEventListener("resize", updateSizes);
  }, []);

  // ✅ When the letter grows (typing), update pageHeight so confetti keeps reaching bottom
  useEffect(() => {
    const fullHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      window.innerHeight
    );
    setPageHeight(fullHeight);
  }, [opened, typingIdx, showActions, accepted, showEndModal]);

  // ===== Human-like Typewriter =====
  useEffect(() => {
    if (!opened) return;

    setTypingIdx(0);
    setShowActions(false);

    let cancelled = false;

    const delayForIndex = (i) => {
      const t = i / Math.max(1, message.length);

      // Fast at beginning, slow near end
      const base = 10 + Math.pow(t, 1.7) * 85;

      const jitter = Math.random() * 18;

      const ch = message[i] ?? "";
      const pause =
        ch === "\n"
          ? 220
          : ch === "." || ch === "!" || ch === "?"
          ? 180
          : ch === ","
          ? 90
          : 0;

      const rareThink = Math.random() < 0.03 ? 250 + Math.random() * 350 : 0;

      return base + jitter + pause + rareThink;
    };

    const tick = (i) => {
      if (cancelled) return;

      const next = i + 1;
      setTypingIdx(next);

      if (next >= message.length) {
        setTimeout(() => !cancelled && setShowActions(true), 400);
        return;
      }

      setTimeout(() => tick(next), delayForIndex(next));
    };

    setTimeout(() => tick(0), delayForIndex(0));

    return () => {
      cancelled = true;
    };
  }, [opened, message]);

  // ===== Accepted Effect =====
  useEffect(() => {
    if (!accepted) return;

    markEnvelopeDone();
    setShowEndModal(true);
  }, [accepted]);

  // ===== Helpers =====
  const addPopup = (text) => {
    const id = ++popupIdRef.current;
    const left = 10 + Math.random() * 70;
    const top = 10 + Math.random() * 20;

    setPopups((p) => [...p, { id, text, left, top }]);

    setTimeout(() => {
      setPopups((p) => p.filter((x) => x.id !== id));
    }, 1500);
  };

  const moveNoButton = () => {
    const x = 10 + Math.random() * 80;
    const y = 15 + Math.random() * 60;
    setNoPos({ x, y });
  };

  const handleNo = () => {
    if (accepted) return;

    const next = noDodges + 1;
    setNoDodges(next);

    addPopup(popupLines[Math.min(next - 1, popupLines.length - 1)]);

    if (next >= 3) {
      setAccepted(true);
      addPopup("Okay okay 😄 — it’s a YES! 💖");
      return;
    }

    moveNoButton();
  };

  const reset = () => {
    setOpened(false);
    setTypingIdx(0);
    setShowActions(false);
    setAccepted(false);
    setShowEndModal(false);
    setNoDodges(0);
    setNoPos({ x: 50, y: 50 });
    setPopups([]);
  };

  const continueToHub = () => {
    navigate("/hub");
  };

  useEffect(() => {
    window.scrollTo({
      top: 120,
      behavior: "auto", // "instant" isn't widely supported
    });
  }, []);

  // ===== JSX =====
  return (
    <div className="game-page">
      {/* Floating Hub Button */}
      <button className="hub-floating" type="button" onClick={continueToHub}>
        ← Hub
      </button>

      {/* ✅ Confetti (full page height) */}
      {accepted && (
        <Confetti
          width={windowSize.width}
          height={pageHeight}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
      )}

      {/* Header */}
      <header className="game-header">
        <div>
          <h1 className="game-title">Digital Envelope 💌</h1>
          <p className="game-subtitle">
            Open the envelope, read the note… and answer honestly 😌
          </p>
        </div>
      </header>

      {/* Main Content */}
      <div className="envelope-container">
        {!opened ? (
          <button className="envelope-btn" type="button" onClick={() => setOpened(true)}>
            <div className="envelope">
              <div className="flap" />
              <div className="heart heart--center">❤</div>
            </div>
            <span>Click to open</span>
          </button>
        ) : (
          <div className="note-card">
            {popups.map((p) => (
              <div
                key={p.id}
                className="popup"
                style={{ left: `${p.left}%`, top: `${p.top}%` }}
              >
                {p.text}
              </div>
            ))}

            <pre className="note-text">
              {message.slice(0, typingIdx)}
              {typingIdx < message.length && <span className="cursor">|</span>}
            </pre>

            {showActions && !accepted && (
              <div className="actions">
                <button className="yes" type="button" onClick={() => setAccepted(true)}>
                  Yes 💖
                </button>

                <button
                  className="no"
                  type="button"
                  onMouseEnter={moveNoButton}
                  onClick={handleNo}
                  style={{ left: `${noPos.x}%`, top: `${noPos.y}%` }}
                >
                  No 🙃
                </button>
              </div>
            )}

            {accepted && (
              <div className="success">
                <h2>It’s a YES! 💘</h2>
                <p>Final invitation unlocked ✅</p>
              </div>
            )}

            <button className="back" type="button" onClick={reset}>
              ← Back
            </button>
          </div>
        )}
      </div>

      {/* Completion Modal */}
      {showEndModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2 className="modal-title">Hi My Valentine 💖</h2>
            <p className="modal-text">Now we have to plan our date💖</p>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={reset} type="button">
                Restart
              </button>
              <button className="btn-primary" onClick={continueToHub} type="button">
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
