// src/Shared/Components/Cards.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import Card from "./Card";

import photo1 from "../../Assets/Images/1.jpeg";
import photo2 from "../../Assets/Images/2.jpeg";
import photo3 from "../../Assets/Images/3.jpeg";
import photo4 from "../../Assets/Images/4.jpeg";
import photo5 from "../../Assets/Images/5.jpeg";
import photo6 from "../../Assets/Images/6.jpeg";
import photo7 from "../../Assets/Images/7.jpeg";
import photo8 from "../../Assets/Images/8.jpeg";

const baseDeck = [
  { id: 0, name: "Amad", img: photo1 },
  { id: 0, name: "Amad", img: photo1 },
  { id: 1, name: "Bran", img: photo2 },
  { id: 1, name: "Bran", img: photo2 },
  { id: 2, name: "Eddard", img: photo3 },
  { id: 2, name: "Eddard", img: photo3 },
  { id: 3, name: "Jon", img: photo4 },
  { id: 3, name: "Jon", img: photo4 },
  { id: 4, name: "Tyrion", img: photo5 },
  { id: 4, name: "Tyrion", img: photo5 },
  { id: 5, name: "Robb", img: photo6 },
  { id: 5, name: "Robb", img: photo6 },
  { id: 6, name: "Bruno", img: photo7 },
  { id: 6, name: "Bruno", img: photo7 },
  { id: 7, name: "Shaw", img: photo8 },
  { id: 7, name: "Shaw", img: photo8 },
];

const buildShuffledDeck = () =>
  baseDeck
    .map((c) => ({ ...c, status: "" }))
    .sort(() => Math.random() - 0.5);

export default function Cards({ onComplete }) {
  const [cards, setCards] = useState(() => buildShuffledDeck());

  const [firstPickIndex, setFirstPickIndex] = useState(-1);
  const firstPickRef = useRef(-1);

  const [isResolving, setIsResolving] = useState(true); // 👈 block clicks initially
  const [didComplete, setDidComplete] = useState(false);

  /* =========================
     👇 SHOW ALL CARDS ON START
     ========================= */
  useEffect(() => {
    // Reveal all cards
    setCards((prev) =>
      prev.map((c) => ({ ...c, status: "active" }))
    );

    const timer = setTimeout(() => {
      // Hide all cards after 2 seconds
      setCards((prev) =>
        prev.map((c) => ({ ...c, status: "" }))
      );
      setIsResolving(false); // allow gameplay
    }, 2000);

    return () => clearTimeout(timer);
  }, []);
  /* ========================= */

  const isComplete = useMemo(() => {
    return cards.length > 0 && cards.every((c) => c.status === "matched");
  }, [cards]);

  useEffect(() => {
    if (isComplete && !didComplete) {
      setDidComplete(true);
      onComplete?.();
    }
  }, [isComplete, didComplete, onComplete]);

  const setCardStatus = (index, status) => {
    setCards((prev) => {
      const next = prev.map((c) => ({ ...c }));
      next[index].status = status;
      return next;
    });
  };

  const setMultipleStatuses = (updates) => {
    setCards((prev) => {
      const next = prev.map((c) => ({ ...c }));
      updates.forEach(({ index, status }) => {
        next[index].status = status;
      });
      return next;
    });
  };

  const handleSecondPick = (secondIndex) => {
    const firstIndex = firstPickIndex;

    setCardStatus(secondIndex, "active");

    if (cards[secondIndex].id === cards[firstIndex].id) {
      setMultipleStatuses([
        { index: firstIndex, status: "matched" },
        { index: secondIndex, status: "matched" },
      ]);
      setFirstPickIndex(-1);
      firstPickRef.current = -1;
      return;
    }

    setIsResolving(true);

    setTimeout(() => {
      setMultipleStatuses([
        { index: firstIndex, status: "" },
        { index: secondIndex, status: "" },
      ]);
      setFirstPickIndex(-1);
      firstPickRef.current = -1;
      setIsResolving(false);
    }, 900);
  };

  const clickHandler = (index) => {
    if (isResolving) return;
    if (cards[index].status === "matched") return;
    if (index === firstPickRef.current) return;

    if (firstPickIndex === -1) {
      firstPickRef.current = index;
      setCardStatus(index, "active");
      setFirstPickIndex(index);
      return;
    }

    handleSecondPick(index);
  };

  return (
    <div className="cards-wrapper">
      <div className="container">
        {cards.map((card, index) => (
          <Card
            key={`${card.id}-${index}`}
            card={card}
            index={index}
            clickHandler={clickHandler}
          />
        ))}
      </div>
    </div>
  );
}
