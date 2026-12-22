# CUBEVERSE

A playful, interactive 3D Rubik's Cube learning universe built with **React 19**, **TypeScript**, **Three.js**, and **Tailwind CSS v4**. Designed with a crisp, flat Japanese stationery aesthetic, tactile direct-drag 3D cube controls, light & dark themes, and zero external backend dependencies.

> **Designed & Developed by [MULWA](https://github.com/mulwa)**

<p align="center">
  <img src="./docs/preview.png" alt="CUBEVERSE — Interactive 3D Rubik's Cube Academy preview" width="100%" />
</p>

---

## Highlights

- **Direct-Drag 3D Cube** — Twist any face by dragging directly on its stickers, drag outside the cube to orbit freely, zoom smoothly, toggle **X-Ray Core** mode, and explode layers with the interactive separation slider.
- **Quest Academy** — 6 progressive worlds spanning 20 structured lessons covering cube anatomy, WCA notation, the 7-stage beginner method, CFOP speedcubing fundamentals, lookahead, and twisty puzzle variants. Every lesson includes an interactive 3D sandbox, common pitfalls, and a mini-quiz.
- **Step Tutor** — Live 7-stage guided walkthrough with **Guided**, **Practice**, **Solo Pro**, **Watch**, and **Why?** modes that validate every twist against the actual cube state.
- **Cube Lab** — Full-viewport 3D workshop with camera presets (`Iso`, `Front`, `Top`, `Back`, `Left`, `Right`, `Bottom`), piece inspector, magic pattern tricks, finish switcher, undo/redo history, and a synchronized 2D unfolded net.
- **Algorithm Library** — Searchable, filterable reference of verified triggers, OLL, PLL, and pattern sequences with animated 3D playback and saved favorites.
- **Stage-by-Stage Solver & Scrambler** — Paint your physical cube's stickers on a responsive 2D net, validate impossible states (edge flips, corner twists, center mismatches), and animate the full step-by-step solve in 3D.
- **Speed Timer** — WCA-style scramble generator, precision stopwatch (`Space` / tap controls), `+2` and `DNF` penalties, `Ao5` / `Ao12` statistics, and persistent solve history.
- **Games Arcade** — 10 replayable mini-games including daily challenges, memory flips, pattern quizzes, move-limit puzzles, and speed races.
- **Trophies & Progress Tracking** — Persistent XP, levels, daily practice streaks, and unlockable achievements stored locally in your browser.
- **Accessible Light & Dark Themes** — Permanent header theme toggle switching cleanly between warm milk-cream and cozy twilight-indigo palettes with crisp outlines and zero drop shadows.

---

## Project Structure

```text
├── docs/
│   └── preview.png              # Application hero preview screenshot
├── public/
│   └── favicon.svg              # Smiling sprout-cube SVG favicon
├── src/
│   ├── assets/images/           # Optimized illustrations (343 KB total)
│   ├── components/
│   │   ├── cube/
│   │   │   ├── Cube3D.tsx       # Three.js interactive 3D cube & raycast drag turns
│   │   │   ├── CubeNet2D.tsx    # Responsive 2D unfolded cube net & sticker painter
│   │   │   └── MoveKeypad.tsx   # Color-coded tactile face-turn keypad
│   │   ├── layout/
│   │   │   └── TopNav.tsx       # Sticky navigation bar & unified theme toggle
│   │   └── ui/
│   │       ├── ConfettiBurst.tsx # Celebration confetti animation
│   │       └── CubeDoodles.tsx   # Inline flat SVG brand logo, doodles & pattern icons
│   ├── views/
│   │   ├── AlgorithmsView.tsx   # Algorithm browser & animated playback
│   │   ├── CubeLabView.tsx      # Full-viewport 3D laboratory & collapsible dock
│   │   ├── GamesView.tsx        # 10 mini-games & daily challenge hub
│   │   ├── HomeView.tsx         # Interactive hero stage & Cube Island bento layout
│   │   ├── LearnView.tsx        # 6-world curriculum & interactive lesson viewer
│   │   ├── ProgressView.tsx     # XP levels, streaks & trophy room
│   │   ├── SettingsView.tsx     # Sound, visuals, X-Ray default & data reset
│   │   ├── SolverView.tsx       # Sticker painter, validator & 7-stage solver
│   │   ├── TimerView.tsx        # Precision speedcubing stopwatch & Ao5/Ao12 stats
│   │   └── TutorView.tsx        # Guided 7-stage live tutor
│   ├── cube/
│   │   ├── engine.ts            # Pure 3×3×3 state model, parser & move engine
│   │   ├── engine.test.ts       # Unit tests for cube math & solver
│   │   ├── palettes.ts          # Cube sticker finishes & color themes
│   │   └── solver.ts            # State validator & 7-stage solving engine
│   ├── data/
│   │   ├── achievements.ts      # Trophy definitions & XP leveling curve
│   │   ├── algorithms.ts        # Verified algorithm library
│   │   ├── assets.ts            # Centralized image asset manifest
│   │   ├── curriculum.ts        # 6 worlds & 20 lesson definitions
│   │   ├── curriculum.test.ts   # Verification tests for all lesson demos
│   │   └── tricks.ts            # Classic visual pattern presets
│   ├── hooks/
│   │   └── useCubeController.ts # Move queue, undo/redo & Web Audio click hook
│   ├── utils/
│   │   ├── audio.ts             # Synthesized tactile twist & celebration audio
│   │   └── storage.ts           # Typed localStorage persistence & timer stats
│   ├── App.tsx                  # Application shell, routing & state sync
│   ├── index.css                # Typography, theme tokens & motion keyframes
│   ├── main.tsx                 # React entry point
│   └── types.ts                 # Shared TypeScript interfaces
├── index.html                   # HTML shell, SEO tags & font preloads
├── package.json                 # Dependencies and npm scripts
├── tsconfig.json                # TypeScript configuration
└── vite.config.ts               # Vite bundling and asset copy plugin
```

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `R` `L` `U` `D` `F` `B` | Turn corresponding face clockwise |
| `Shift` + face key | Turn face counter-clockwise (prime move) |
| `Ctrl` + `Z` | Undo last move (Cube Lab) |
| `H` | Collapse / expand bottom control dock (Cube Lab) |
| `Space` | Start / stop timer (Timer view) |

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Run TypeScript type check
npm run lint

# Run cube engine, solver, and curriculum unit tests
npm test

# Build for production
npm run build

# Preview production build locally
npm run preview
```

---

## Tech Stack

- **UI Framework:** React 19 & TypeScript
- **3D Rendering:** Three.js (custom raycast face-drag turning, X-Ray core, exploded layers)
- **Styling:** Tailwind CSS v4 (flat rounded aesthetic, dark mode class strategy, zero drop shadows)
- **Typography:** M PLUS Rounded 1c, Zen Maru Gothic, Azeret Mono
- **Icons:** Lucide React
- **Audio:** Web Audio API synthesized mechanical clicks & chimes
- **Build Tool:** Vite

---

## License & Author

Developed and maintained by **MULWA**. © 2026 MULWA.
