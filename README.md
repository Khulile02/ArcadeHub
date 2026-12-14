# ArcadeHub

A responsive, browser-based collection of casual games built with React, JavaScript and Vite. ArcadeHub demonstrates component-based UI development, interactive game logic, state management and browser APIs.

## Demo

[Configured Render deployment](https://arcadehub-cspl.onrender.com/hub)

## Games

| Game             | Description                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Trivia Challenge | Randomised multiple-choice questions, score tracking, explanations and answer review.       |
| Memory Match     | Shuffled matching cards, multiple difficulty levels, move counting and a timer.             |
| Treasure Hunt    | A grid-based puzzle with numerical clues, limited attempts and completion bonuses.          |
| Snake            | Real-time movement, collision detection, keyboard and touch controls, and increasing speed. |

## Features

- Independent access to each game through a searchable game library.
- Completion tracking and personal-best scores stored locally in the browser.
- Responsive layouts with a consistent blue-and-green visual theme.
- A compact music player with previous/next and play/pause controls.
- Replay controls, difficulty settings and game feedback.

## Technologies

React, JavaScript, React Router, Vite, CSS, the HTML audio API and localStorage.

## Repository structure

```text
ArcadeHub/
├── src/
│   ├── App/                # Routing, layout and shared progress storage
│   ├── Pages/              # Welcome page and game library
│   ├── Features/Games/     # Individual game implementations
│   └── Shared/Components/  # Shared components and trivia question data
├── public/
├── index.html
└── package.json
```

## Getting started

Use a Node.js version compatible with the installed Vite version (Node.js 24 LTS is a suggested starting point).

```bash
git clone https://github.com/Khulile02/ArcadeHub.git
cd ArcadeHub
npm ci
npm run dev
```

Open the URL shown by Vite. No backend or database is required.

The existing music player imports eight local MP3 files. For a public clone to build, the referenced files must be present and legally redistributable, or the player must be configured to use appropriately licensed alternatives. Commercial recordings and personal images are not part of any implied software licence.

## Build and deployment

```bash
npm run lint
npm run build
npm run preview
```

Deploy `dist/` as a Render static site using the build command `npm ci && npm run build`. Configure a rewrite from `/*` to `/index.html` so React Router routes work after a page refresh.

## Engineering focus

- React state and reducer-based game loops.
- Randomised puzzle generation and validation.
- Browser event handling, timing and persistent client-side state.
- Reusable UI components and responsive CSS.

## Next improvements

Add automated game-logic tests, a CI build, accessible game interaction checks and a public-domain or explicitly licensed soundtrack. Remove unused legacy components and personal assets before publishing a recruiter-facing release.

## Music and assets

Only distribute music and images for which permission has been obtained. Document the source and licence for every asset included in the public release. The code and third-party assets are subject to their respective rights.
