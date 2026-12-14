import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import { useEffect } from "react";

import ExperienceLayout from "./Layout/ExperienceLayout";

// Pages
import WelcomePage from "../Pages/Welcome/WelcomePage";
import HubPage from "../Pages/Hub/HubPage";

// Games
import Game1 from "../Features/Games/Game1/Game1";
import Game2 from "../Features/Games/Game2/Game2";
import Game3 from "../Features/Games/Game3/Game3";
import Game4 from "../Features/Games/Game4/Game4";

import "./App.css";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <ExperienceLayout>
      <div className="arcade-app">
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<WelcomePage />} />

          <Route path="/hub" element={<HubPage />} />

          <Route path="/game1" element={<Game1 />} />

          <Route path="/game2" element={<Game2 />} />

          <Route path="/game3" element={<Game3 />} />

          <Route path="/game4" element={<Game4 />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ExperienceLayout>
  );
}
