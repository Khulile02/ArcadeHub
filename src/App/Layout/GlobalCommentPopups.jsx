// src/app/layout/GlobalCommentPopups.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import "./GlobalCommentPopups.css";

export default function GlobalCommentPopups() {
  const messages = useMemo(
    () => [
      "Hey… you’re doing amazing 😌",
      "Don’t rush… enjoy it 💖",
      "Okay but this is kinda cute 😭",
      "I’m smiling right now.",
      "You better not miss this part 👀",
      "Reminder: you’re my favorite human ✨",
    ],
    []
  );

  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);

  const firstTimeoutRef = useRef(null);
  const intervalRef = useRef(null);
  const hideTimeoutRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    const firstDelay = 60_000;  // ✅ first popup after 1 minute
    const repeatEvery = 60_000; // ✅ then every 1 minute
    const displayFor = 5_000;   // stays visible 5 seconds

    const showPopup = () => {
      if (!mounted) return;

      // next message
      setIdx((i) => (i + 1) % messages.length);
      setVisible(true);

      if (hideTimeoutRef.current) window.clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = window.setTimeout(() => {
        if (!mounted) return;
        setVisible(false);
      }, displayFor);
    };

    // first show after 1 minute, then start interval
    firstTimeoutRef.current = window.setTimeout(() => {
      showPopup();

      intervalRef.current = window.setInterval(() => {
        showPopup();
      }, repeatEvery);
    }, firstDelay);

    return () => {
      mounted = false;

      if (firstTimeoutRef.current) window.clearTimeout(firstTimeoutRef.current);
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (hideTimeoutRef.current) window.clearTimeout(hideTimeoutRef.current);

      firstTimeoutRef.current = null;
      intervalRef.current = null;
      hideTimeoutRef.current = null;
    };
  }, [messages.length]);

  return (
    <div className={`global-comment ${visible ? "is-visible" : ""}`}>
      <div className="global-comment-bubble">{messages[idx]}</div>
    </div>
  );
}
