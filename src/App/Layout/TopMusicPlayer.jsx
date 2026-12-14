import { useCallback, useEffect, useRef, useState } from "react";
import "./TopMusicPlayer.css";

// ==========================================
// ORIGINAL MUSIC FILES
// ==========================================

import song1 from "./Tracks/songs1.mp3";
import song2 from "./Tracks/songs2.mp3";
import song3 from "./Tracks/songs3.mp3";
import song4 from "./Tracks/songs4.mp3";
import song5 from "./Tracks/songs5.mp3";
import song6 from "./Tracks/songs6.mp3";
import song7 from "./Tracks/songs7.mp3";
import song8 from "./Tracks/songs8.mp3";

// ==========================================
// PLAYLIST
// ==========================================

const playlist = [
  {
    id: 1,
    title: "Deeper",
    artist: "Holly Rey",
    src: song1,
  },
  {
    id: 2,
    title: "Selema (Po Po",
    artist: "Musa Keys",
    src: song2,
  },
  {
    id: 3,
    title: "Paradise",
    artist: "Aka",
    src: song3,
  },
  {
    id: 4,
    title: "You Try",
    artist: "Simmy",
    src: song4,
  },
  {
    id: 5,
    title: "Ama Get Down",
    artist: "Something Soweto",
    src: song5,
  },
  {
    id: 6,
    title: "Sijabulile",
    artist: "Vico Da Sporo",
    src: song6,
  },
  {
    id: 7,
    title: "Mamele",
    artist: "Mi Casa",
    src: song7,
  },
  {
    id: 8,
    title: "Little Things",
    artist: "Manana",
    src: song8,
  },
];

// ==========================================
// MUSIC ICONS
// ==========================================

function MusicIcon({ name, size = 20 }) {
  const icons = {
    music: (
      <>
        <path d="M9 18V5l12-2v13" />
        <ellipse cx="6" cy="18" rx="3" ry="2" />
        <ellipse cx="18" cy="16" rx="3" ry="2" />
      </>
    ),

    play: <path d="m8 5 12 7-12 7V5Z" fill="currentColor" stroke="none" />,

    pause: (
      <>
        <rect
          x="6"
          y="4"
          width="4"
          height="16"
          rx="1"
          fill="currentColor"
          stroke="none"
        />

        <rect
          x="14"
          y="4"
          width="4"
          height="16"
          rx="1"
          fill="currentColor"
          stroke="none"
        />
      </>
    ),

    previous: (
      <>
        <path d="m19 5-12 7 12 7V5Z" fill="currentColor" stroke="none" />

        <path d="M4 5v14" />
      </>
    ),

    next: (
      <>
        <path d="m5 5 12 7-12 7V5Z" fill="currentColor" stroke="none" />

        <path d="M20 5v14" />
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
// MUSIC PLAYER
// ==========================================

export default function TopMusicPlayer() {
  const audioRef = useRef(null);
  const playerRef = useRef(null);

  const hasInteracted = useRef(false);
  const wantsPlayback = useRef(false);
  const playbackRequest = useRef(0);

  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Random starting song.

  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.floor(Math.random() * playlist.length),
  );

  const currentIndexRef = useRef(currentIndex);

  const current = playlist[currentIndex];

  // ==========================================
  // PLAY AUDIO
  // ==========================================

  const playAudio = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio) return;

    const request = ++playbackRequest.current;

    wantsPlayback.current = true;

    setLoading(true);
    setError("");

    try {
      await audio.play();

      if (request !== playbackRequest.current) {
        return;
      }

      setPlaying(!audio.paused);
      setLoading(false);
    } catch (err) {
      if (request !== playbackRequest.current) {
        return;
      }

      wantsPlayback.current = false;

      setPlaying(false);
      setLoading(false);

      if (err.name !== "AbortError") {
        setError("Unable to play this song.");
      }
    }
  }, []);

  // ==========================================
  // PAUSE AUDIO
  // ==========================================

  function pauseAudio() {
    const audio = audioRef.current;

    if (!audio) return;

    playbackRequest.current += 1;
    wantsPlayback.current = false;

    audio.pause();

    setPlaying(false);
    setLoading(false);
  }

  // ==========================================
  // INITIAL SETUP
  // ==========================================

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return;

    // Background music volume.

    audio.volume = 0.35;

    audio.src = playlist[currentIndexRef.current].src;

    // Start music after the first click.

    function startOnFirstClick(event) {
      if (hasInteracted.current) return;

      if (playerRef.current?.contains(event.target)) {
        return;
      }

      hasInteracted.current = true;

      playAudio();
    }

    window.addEventListener("click", startOnFirstClick);

    return () => {
      window.removeEventListener("click", startOnFirstClick);

      playbackRequest.current += 1;
      wantsPlayback.current = false;

      audio.pause();
    };
  }, [playAudio]);

  // ==========================================
  // PLAY / PAUSE
  // ==========================================

  function togglePlay() {
    hasInteracted.current = true;

    if (wantsPlayback.current) {
      pauseAudio();
    } else {
      playAudio();
    }
  }

  // ==========================================
  // CHANGE TRACK
  // ==========================================

  function changeTrack(direction) {
    const audio = audioRef.current;

    if (!audio) return;

    hasInteracted.current = true;

    const nextIndex =
      (currentIndexRef.current + direction + playlist.length) % playlist.length;

    playbackRequest.current += 1;

    audio.pause();

    currentIndexRef.current = nextIndex;

    setCurrentIndex(nextIndex);
    setPlaying(false);
    setError("");

    audio.src = playlist[nextIndex].src;

    audio.load();

    playAudio();
  }

  function previousTrack() {
    changeTrack(-1);
  }

  function nextTrack() {
    changeTrack(1);
  }

  // ==========================================
  // AUDIO EVENTS
  // ==========================================

  function handlePlaying() {
    if (!wantsPlayback.current || audioRef.current?.paused) {
      return;
    }

    setPlaying(true);
    setLoading(false);
    setError("");
  }

  function handlePause() {
    if (audioRef.current?.paused) {
      setPlaying(false);
    }
  }

  function handleWaiting() {
    if (wantsPlayback.current) {
      setLoading(true);
    }
  }

  function handleError() {
    playbackRequest.current += 1;
    wantsPlayback.current = false;

    setPlaying(false);
    setLoading(false);

    setError("Track unavailable. Try another song.");
  }

  function handleEnded() {
    if (wantsPlayback.current) {
      nextTrack();
    }
  }

  const status = error
    ? "Unavailable"
    : loading
      ? "Loading..."
      : playing
        ? "Now playing"
        : "Paused";

  // ==========================================
  // PLAYER INTERFACE
  // ==========================================

  return (
    <div className="top-music-wrap" ref={playerRef}>
      <div className={`top-music ${playing ? "is-playing" : ""}`}>
        {/* Music Icon */}

        <div className="top-music-icon">
          <MusicIcon name="music" size={21} />
        </div>

        {/* Song Information */}

        <div
          className="top-music-text"
          title={`${current.title} — ${current.artist}`}
        >
          <div className="top-music-title">
            <span className={`top-music-status ${playing ? "active" : ""}`} />

            {status}
          </div>

          <div className="top-music-track">{current.title}</div>

          <div className="top-music-artist">{current.artist}</div>
        </div>

        {/* Playback Controls */}

        <div className="top-music-controls">
          {/* Previous Song */}

          <button
            type="button"
            className="top-music-btn"
            onClick={previousTrack}
            title="Previous song"
            aria-label="Previous song"
          >
            <MusicIcon name="previous" size={18} />
          </button>

          {/* Play / Pause */}

          <button
            type="button"
            className="top-music-btn music-play-btn"
            onClick={togglePlay}
            title={playing || loading ? "Pause music" : "Play music"}
            aria-label={playing || loading ? "Pause music" : "Play music"}
          >
            {loading ? (
              <span className="music-loading-spinner" />
            ) : (
              <MusicIcon name={playing ? "pause" : "play"} size={19} />
            )}
          </button>

          {/* Next Song */}

          <button
            type="button"
            className="top-music-btn"
            onClick={nextTrack}
            title="Next song"
            aria-label="Next song"
          >
            <MusicIcon name="next" size={18} />
          </button>
        </div>

        {/* Audio Player */}

        <audio
          ref={audioRef}
          preload="none"
          onPlaying={handlePlaying}
          onPause={handlePause}
          onWaiting={handleWaiting}
          onEnded={handleEnded}
          onError={handleError}
        />
      </div>

      {/* Error Message */}

      {error && (
        <div className="top-music-error" role="status">
          {error}
        </div>
      )}
    </div>
  );
}
