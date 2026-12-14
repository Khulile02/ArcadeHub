// src/Shared/Components/QuestionCard.jsx
// QuestionCard (Game 1 quiz)
// ✅ Same behavior
// ✅ No Tailwind classes
// ✅ CSS-driven styles

import "../../Features/Games/Game1/Game1.css";


export default function QuestionCard({
  data,
  onAnswer,
  showFeedback,
  selected,
  current,
  total,
}) {
  // Guard: if data not ready, don't crash the app
  if (!data) {
    return (
      <div className="qc-card qc-card--loading">
        Loading question...
      </div>
    );
  }

  const { question, options, answer } = data;

  // Button state rules:
  // - Before selection: hover + clickable
  // - After selection:
  //   - correct answer = green
  //   - selected wrong answer = red
  //   - all others = gray
  const getButtonClass = (option) => {
    if (!showFeedback) return "qc-option qc-option--idle";
    if (option === answer) return "qc-option qc-option--correct";
    if (option === selected) return "qc-option qc-option--wrong";
    return "qc-option qc-option--neutral";
  };

  const progressPercent = selected
    ? Math.round(((current + 1) / total) * 100)
    : Math.round((current / total) * 100);

  return (
    <div className="qc-card">
      <div className="qc-header">
        <h2 className="qc-title">
          Question {current + 1} of {total}
        </h2>

        <span className="qc-pill">{progressPercent}% complete</span>
      </div>

      <p className="qc-question">{question}</p>

      <div className="qc-options">
        {options.map((option, index) => (
          <button
            key={index}
            type="button"
            className={getButtonClass(option)}
            onClick={() => onAnswer?.(option)}
            disabled={showFeedback}
            aria-disabled={showFeedback}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
