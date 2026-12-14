import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Questions } from "../../../Shared/Components/Questions";
import { markGame1Done } from "../../../App/State/ProgressStore";

import "./Game1.css";

// ==========================================
// GAME CONFIGURATION
// ==========================================

const PASS_MARK = 60;
const QUESTIONS_PER_GAME = 10;
const OPTION_LABELS = ["A", "B", "C", "D"];

// ==========================================
// SHUFFLE QUESTIONS AND ANSWERS
// ==========================================

function shuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function generateQuiz() {
  return shuffle(Questions)
    .slice(0, QUESTIONS_PER_GAME)
    .map((question) => ({
      ...question,
      options: shuffle(question.options),
    }));
}

// ==========================================
// REUSABLE ICON COMPONENT
// ==========================================

function QuizIcon({ name, size = 24 }) {
  const icons = {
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

    check: <path d="m5 12 4 4L19 6" />,

    close: <path d="m6 6 12 12M18 6 6 18" />,

    arrow: (
      <>
        <path d="M4 12h16" />
        <path d="m14 6 6 6-6 6" />
      </>
    ),

    back: (
      <>
        <path d="M20 12H4" />
        <path d="m10 6-6 6 6 6" />
      </>
    ),

    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),

    reset: (
      <>
        <path d="M3 12a9 9 0 1 1 3 7" />
        <path d="M3 4v8h8" />
      </>
    ),

    list: (
      <>
        <path d="M9 6h11M9 12h11M9 18h11" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" />
      </>
    ),

    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 7h.01" />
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

function QuizStat({ label, value, icon }) {
  return (
    <article className="quiz-stat-card">
      <div className="quiz-stat-icon">
        <QuizIcon name={icon} size={21} />
      </div>

      <div className="quiz-stat-info">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

// ==========================================
// MAIN GAME COMPONENT
// ==========================================

export default function Game1() {
  const navigate = useNavigate();

  // Game stages: intro | playing | finished

  const [stage, setStage] = useState("intro");

  const [quizQuestions, setQuizQuestions] = useState(generateQuiz);

  const [currentIndex, setCurrentIndex] = useState(0);

  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const [score, setScore] = useState(0);

  const [answerHistory, setAnswerHistory] = useState([]);

  const [showReview, setShowReview] = useState(false);

  // ==========================================
  // DERIVED VALUES
  // ==========================================

  const totalQuestions = quizQuestions.length;

  const currentQuestion = quizQuestions[currentIndex];

  const answeredQuestions = answerHistory.length;

  const hasAnswered = selectedAnswer !== null;

  const isCorrect = hasAnswered && selectedAnswer === currentQuestion?.answer;

  const accuracy =
    answeredQuestions > 0 ? Math.round((score / answeredQuestions) * 100) : 0;

  const percentage =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const progressPercentage =
    totalQuestions > 0
      ? Math.round((answeredQuestions / totalQuestions) * 100)
      : 0;

  const hasWon = stage === "finished" && percentage >= PASS_MARK;

  const incorrectAnswers = answeredQuestions - score;

  const questionsRemaining = totalQuestions - answeredQuestions;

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
  // START OR RESTART QUIZ
  // ==========================================

  function startQuiz() {
    setQuizQuestions(generateQuiz());
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setAnswerHistory([]);
    setShowReview(false);
    setStage("playing");

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  // ==========================================
  // SELECT ANSWER
  // ==========================================

  function handleAnswer(option) {
    if (stage !== "playing" || hasAnswered) {
      return;
    }

    const correct = option === currentQuestion.answer;

    setSelectedAnswer(option);

    if (correct) {
      setScore((previousScore) => previousScore + 1);
    }

    setAnswerHistory((previousHistory) => [
      ...previousHistory,
      {
        question: currentQuestion.question,
        category: currentQuestion.category,
        selectedAnswer: option,
        correctAnswer: currentQuestion.answer,
        explanation: currentQuestion.explanation,
        correct,
      },
    ]);
  }

  // ==========================================
  // NEXT QUESTION OR FINISH
  // ==========================================

  function nextQuestion() {
    if (stage !== "playing" || !hasAnswered) return;

    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((previousIndex) => previousIndex + 1);

      setSelectedAnswer(null);

      return;
    }

    // Record successful completion.
    // This does not control access to other games.

    if (totalQuestions > 0 && (score / totalQuestions) * 100 >= PASS_MARK) {
      markGame1Done();
    }

    setStage("finished");

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  // ==========================================
  // ANSWER STYLING
  // ==========================================

  function getOptionClass(option) {
    if (!hasAnswered) return "";

    if (option === currentQuestion.answer) {
      return "is-correct";
    }

    if (option === selectedAnswer) {
      return "is-incorrect";
    }

    return "is-neutral";
  }

  return (
    <main className="arcade-quiz">
      <div className="quiz-layout">
        {/* ==========================================
            NAVIGATION
        ========================================== */}

        <header className="quiz-navbar">
          <button type="button" className="quiz-back-button" onClick={goToHub}>
            <QuizIcon name="back" size={18} />
            Back to Hub
          </button>

          <button type="button" className="quiz-brand" onClick={goToHub}>
            Arcade<span>Hub</span>
          </button>
        </header>

        {/* ==========================================
            GAME HEADER
        ========================================== */}

        <section className="quiz-page-header">
          <div>
            <span className="quiz-eyebrow">Game 01 / Trivia</span>

            <h1>Trivia Challenge</h1>

            <p>
              Explore different topics and put your general knowledge to the
              test.
            </p>
          </div>

          <div className="quiz-header-icon">
            <QuizIcon name="brain" size={36} />
          </div>
        </section>

        {/* ==========================================
            INTRODUCTION SCREEN
        ========================================== */}

        {stage === "intro" && (
          <section className="quiz-intro">
            <div className="quiz-intro-banner">
              <div className="quiz-intro-banner-content">
                <span>General Knowledge</span>

                <h2>How much do you know?</h2>

                <p>
                  Challenge yourself with questions covering science,
                  technology, history, geography and more.
                </p>
              </div>

              <div className="quiz-intro-art">
                <QuizIcon name="brain" size={100} />
              </div>
            </div>

            <div className="quiz-intro-body">
              <div className="quiz-intro-stats">
                <QuizStat
                  label="Questions"
                  value={totalQuestions}
                  icon="list"
                />

                <QuizStat
                  label="Pass Mark"
                  value={`${PASS_MARK}%`}
                  icon="target"
                />

                <QuizStat label="Time Limit" value="None" icon="info" />
              </div>

              <div className="quiz-rules">
                <h3>How to play</h3>

                <ul>
                  <li>
                    <QuizIcon name="check" size={17} />
                    Select one answer for each question.
                  </li>

                  <li>
                    <QuizIcon name="check" size={17} />
                    Each correct answer earns one point.
                  </li>

                  <li>
                    <QuizIcon name="check" size={17} />
                    Review the explanation after answering.
                  </li>

                  <li>
                    <QuizIcon name="check" size={17} />
                    Score at least {PASS_MARK}% to complete the challenge.
                  </li>

                  <li>
                    <QuizIcon name="check" size={17} />
                    Replay anytime with randomized questions.
                  </li>
                </ul>
              </div>

              <div className="quiz-intro-actions">
                <button
                  type="button"
                  className="quiz-primary-button"
                  onClick={startQuiz}
                  disabled={totalQuestions === 0}
                >
                  Start Challenge
                  <QuizIcon name="arrow" size={18} />
                </button>

                <span>No time pressure. Play at your own pace.</span>
              </div>
            </div>
          </section>
        )}

        {/* ==========================================
            ACTIVE QUIZ
        ========================================== */}

        {stage === "playing" && currentQuestion && (
          <>
            {/* Statistics */}

            <section className="quiz-statistics">
              <QuizStat
                label="Question"
                value={`${String(currentIndex + 1).padStart(
                  2,
                  "0",
                )} / ${totalQuestions}`}
                icon="list"
              />

              <QuizStat
                label="Correct Answers"
                value={String(score).padStart(2, "0")}
                icon="check"
              />

              <QuizStat label="Accuracy" value={`${accuracy}%`} icon="target" />
            </section>

            {/* Progress */}

            <section className="quiz-progress-section">
              <div className="quiz-progress-header">
                <span>Quiz Progress</span>

                <strong>{progressPercentage}%</strong>
              </div>

              <div
                className="quiz-progress-track"
                role="progressbar"
                aria-label="Quiz progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercentage}
              >
                <div
                  className="quiz-progress-fill"
                  style={{
                    width: `${progressPercentage}%`,
                  }}
                />
              </div>
            </section>

            {/* Question Card */}

            <section className="quiz-question-card" key={currentIndex}>
              <div className="quiz-question-meta">
                <span className="quiz-category">
                  {currentQuestion.category}
                </span>

                <span className="quiz-question-number">
                  Question {String(currentIndex + 1).padStart(2, "0")}
                </span>
              </div>

              <h2 className="quiz-question-title">
                {currentQuestion.question}
              </h2>

              <p className="quiz-question-instruction">
                Select the correct answer below.
              </p>

              {/* Answer Options */}

              <div className="quiz-options">
                {currentQuestion.options.map((option, index) => (
                  <button
                    type="button"
                    key={option}
                    className={`quiz-option ${getOptionClass(option)}`}
                    onClick={() => handleAnswer(option)}
                    disabled={hasAnswered}
                  >
                    <span className="quiz-option-letter">
                      {OPTION_LABELS[index]}
                    </span>

                    <span className="quiz-option-text">{option}</span>

                    {hasAnswered && option === currentQuestion.answer && (
                      <QuizIcon name="check" size={22} />
                    )}

                    {hasAnswered &&
                      option === selectedAnswer &&
                      option !== currentQuestion.answer && (
                        <QuizIcon name="close" size={22} />
                      )}
                  </button>
                ))}
              </div>

              {/* Answer Feedback */}

              {hasAnswered && (
                <div
                  className={`quiz-feedback ${
                    isCorrect ? "feedback-correct" : "feedback-incorrect"
                  }`}
                  role="status"
                >
                  <div className="quiz-feedback-icon">
                    <QuizIcon name={isCorrect ? "check" : "info"} size={23} />
                  </div>

                  <div>
                    <h3>
                      {isCorrect ? "Correct answer!" : "Not quite right."}
                    </h3>

                    {!isCorrect && (
                      <p>
                        Correct answer:{" "}
                        <strong>{currentQuestion.answer}</strong>
                      </p>
                    )}

                    <p>{currentQuestion.explanation}</p>
                  </div>
                </div>
              )}

              {/* Question Navigation */}

              <div className="quiz-question-footer">
                <span>
                  {questionsRemaining}{" "}
                  {questionsRemaining === 1 ? "question" : "questions"}{" "}
                  remaining
                </span>

                <button
                  type="button"
                  className="quiz-primary-button"
                  onClick={nextQuestion}
                  disabled={!hasAnswered}
                >
                  {currentIndex + 1 === totalQuestions
                    ? "View Results"
                    : "Next Question"}

                  <QuizIcon name="arrow" size={18} />
                </button>
              </div>
            </section>
          </>
        )}

        {/* ==========================================
            RESULTS DASHBOARD
        ========================================== */}

        {stage === "finished" && (
          <section className="quiz-results">
            <div className="quiz-results-header">
              <div
                className={`quiz-result-icon ${
                  hasWon ? "result-pass" : "result-retry"
                }`}
              >
                <QuizIcon name={hasWon ? "trophy" : "target"} size={42} />
              </div>

              <span className="quiz-eyebrow">Challenge Finished</span>

              <h2>{hasWon ? "Well played!" : "Keep practising!"}</h2>

              <p>
                {hasWon
                  ? "You successfully completed the Trivia Challenge."
                  : `You need at least ${PASS_MARK}% to complete the challenge. You can try again anytime.`}
              </p>

              {/* Score Circle */}

              <div
                className="quiz-score-ring"
                style={{
                  "--score": `${percentage}%`,
                }}
              >
                <div className="quiz-score-ring-inner">
                  <strong>{percentage}%</strong>
                  <span>Final Score</span>
                </div>
              </div>

              <span
                className={`quiz-result-status ${
                  hasWon ? "status-pass" : "status-retry"
                }`}
              >
                {hasWon ? "Challenge Completed" : "Challenge Not Passed"}
              </span>
            </div>

            {/* Result Statistics */}

            <div className="quiz-result-stats">
              <QuizStat label="Correct" value={score} icon="check" />

              <QuizStat
                label="Incorrect"
                value={incorrectAnswers}
                icon="close"
              />

              <QuizStat
                label="Total Questions"
                value={totalQuestions}
                icon="list"
              />
            </div>

            {/* Result Actions */}

            <div className="quiz-result-actions">
              <button
                type="button"
                className="quiz-primary-button"
                onClick={startQuiz}
              >
                <QuizIcon name="reset" size={18} />
                Play Again
              </button>

              <button
                type="button"
                className="quiz-secondary-button"
                onClick={goToHub}
              >
                Back to Game Library
                <QuizIcon name="arrow" size={18} />
              </button>
            </div>

            {/* Review Answers */}

            <div className="quiz-review-section">
              <button
                type="button"
                className="quiz-review-toggle"
                aria-expanded={showReview}
                aria-controls="quiz-answer-review"
                onClick={() => setShowReview(!showReview)}
              >
                <span>
                  <QuizIcon name="list" size={19} />
                  Review Your Answers
                </span>

                <span>{showReview ? "−" : "+"}</span>
              </button>

              {showReview && (
                <div className="quiz-review-list" id="quiz-answer-review">
                  {answerHistory.map((item, index) => (
                    <article className="quiz-review-item" key={index}>
                      <div className="quiz-review-heading">
                        <span>Question {index + 1}</span>

                        <span
                          className={
                            item.correct ? "review-correct" : "review-incorrect"
                          }
                        >
                          <QuizIcon
                            name={item.correct ? "check" : "close"}
                            size={15}
                          />

                          {item.correct ? "Correct" : "Incorrect"}
                        </span>
                      </div>

                      <h3>{item.question}</h3>

                      <p>
                        Your answer: <strong>{item.selectedAnswer}</strong>
                      </p>

                      {!item.correct && (
                        <p>
                          Correct answer: <strong>{item.correctAnswer}</strong>
                        </p>
                      )}

                      <p className="quiz-review-explanation">
                        {item.explanation}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==========================================
            FOOTER
        ========================================== */}

        <footer className="quiz-footer">
          <span>© {new Date().getFullYear()} ArcadeHub</span>

          <span>Trivia Challenge / Game 01</span>
        </footer>
      </div>
    </main>
  );
}
