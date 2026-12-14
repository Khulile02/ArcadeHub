// src/Shared/Components/Card.jsx
// Card (memory game)
// - Adds guard so locked/matched cards can't be clicked again
// - Adds accessibility basics (button semantics + keyboard support)
// - Fixes alt text fallback
// - Keeps the API: ({ card, index, clickHandler })

export default function Card({ card, index, clickHandler }) {
  // ✅ Prevent clicks when card is already revealed/matched/disabled (depending on your statuses)
  const isBlocked =
    card?.status === "matched" ||
    card?.status === "active" ||
    card?.status === "disabled" ||
    card?.status === "blocked";

  const handleClick = () => {
    // Guard: ignore clicks when blocked
    if (isBlocked) return;

    clickHandler?.(index);
  };

  const handleKeyDown = (e) => {
    if (isBlocked) return;

    // Let Enter/Space trigger the same click behavior
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      clickHandler?.(index);
    }
  };

  return (
    <button
      type="button"
      className={`card ${card?.status ?? ""}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={isBlocked}
      aria-label={card?.name ? `Card: ${card.name}` : `Card ${index + 1}`}
    >
      <img
        src={card?.img}
        alt={card?.name ?? card?.Name ?? `Card ${index + 1}`}
        draggable="false"
      />
    </button>
  );
}
