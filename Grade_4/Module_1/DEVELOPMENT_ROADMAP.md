# Development Roadmap & Checklist — Intellia360 Grade 4, Module 1

## Milestone Overview

```text
[Stage 1: Analysis] ─▶ [Stage 2: Architecture & Setup] ─▶ (USER REVIEW GATE)
                                                               │
        ┌──────────────────────────────────────────────────────┘
        ▼
[Stage 3: Design System] + [Stage 4: Content & Flow]
        │                          │
        ▼                          ▼
[Stage 5: Simulations]     [Stage 8: 100 Practice Questions]
        │                          │
        └──────────┬───────────────┘
                   ▼
   [Stage 6: Image Assets] + [Stage 7: ElevenLabs Audio MP3s]
                   │
                   ▼
        [Stage 9: Full React + Vite Build]
                   │
                   ▼
   [Stage 10: Testing, Asset Validation & Packaging]
```

---

## Stage-by-Stage Checklist

### Stage 1: Workspace & Reference Analysis
- [x] Inspect `intellia360/` workspace recursively
- [x] Verify presence/absence of reference modules, ZIPs, assets, or docs (none present)
- [x] Check Node.js (`v24.19.0`), npm (`11.17.0`), and Git (`2.55.0`)
- [x] Document reuse vs. greenfield scope

### Stage 2: Project Architecture & Initial Setup *(Current Deliverable)*
- [x] Finalize `Grade_4/Module_1/` directory structure
- [x] Create root planning docs (`README.md`, `PROJECT_PLAN.md`, `REQUIREMENTS.md`, `DEVELOPMENT_ROADMAP.md`)
- [x] Create technical docs (`docs/architecture.md`, `design_system.md`, `learning_flow.md`, `audio_plan.md`, `image_asset_plan.md`, `testing_plan.md`)
- [x] Create `.env.example`, `.gitignore`, and `package.json` dependency plan
- [x] Define data schemas (`src/data/schemas.js`) for audio, images, and 100 Practice questions
- [ ] **GATE:** User review and approval of proposed architecture and plan

### Stage 3: UI/UX & Design System Preparation
- [x] Implement CSS design tokens (`src/styles/tokens.css`, `global.css`)
- [x] Build core UI primitives (`ModuleShell`, `AudioControlBar`, `MascotBubble`, `CodeBlockDisplay`, `InteractiveImageMap`, `FeedbackBanner`, `InfoModal`)
- [x] Verify responsive layout, WCAG-aligned focus indicators, and `>= 48px` tap targets

### Stage 4: Educational Content & Learning-Flow Authoring
- [x] Finalize full Grade 4 copy for Intro, Wonder, Story (7 slides), and Reflection (`src/data/moduleContent.js`)
- [x] Author narration scripts for every phase screen, simulation, and Practice item (`src/data/audioManifest.js`)
- [x] Review reading level and pedagogical pacing across all 8 concepts

### Stage 5: Simulation & Interactive Activity Development
- [x] Build Activity 1–4 in Wonder (`WonderPhase.jsx`) including aligned image hitboxes (`coded_classroom_scene.svg`)
- [x] Build Simulation A: Algorithm Sequencer (`AlgorithmSequencer.jsx`)
- [x] Build Simulation B: Python Command Explorer (`PythonCommandExplorer.jsx` + `pythonSimulator.js`)
- [x] Build Simulation C: Greeting Bot Workshop (`GreetingBotWorkshop.jsx`)

### Stage 6: Visual & Story Image Production
- [x] Create 4 Pip character poses (`pip_happy.jpg`, `pip_thinking.jpg`, `pip_celebrate.jpg`, `pip_confused.jpg`)
- [x] Create 7 Story slide illustrations (`story_01` & `story_03` AI-generated `.jpg`; `story_02`, `story_04`–`story_07` custom `.svg`)
- [x] Create interactive desk scene (`coded_classroom_scene.svg`) and achievement badge (`greeting_bot_badge.svg`)
- [x] Validate all 13/13 image references and hitbox bounds with `scripts/validate_assets.js`

### Stage 7: ElevenLabs Audio Generation & AudioController
- [x] Implement centralized `AudioController` (`src/audio/AudioController.js`) with epoch/token cancellation
- [x] Finalize complete narration manifest (`232` clips: Phases + Simulations + 100 Questions + 100 Hints)
- [x] Implement & dry-run verify `scripts/generate_audio.js` (Voice ID `Xb7hH8MSUJpSbSDYk0k2`)
- [ ] Generate all MP3s offline into `public/assets/audio/` (pending user's private `ELEVENLABS_API_KEY` in `.env`)
- [ ] Run `node scripts/validate_assets.js --strict-audio` after MP3 generation

### Stage 8: Practice Phase (10 Worlds × 10 Questions)
- [x] Author World 1–5 datasets (`src/data/practiceWorlds/worlds1to5.js` — 50 questions)
- [x] Author World 6–10 datasets (`src/data/practiceWorlds/worlds6to10.js` — 50 questions)
- [x] Implement Practice Engine (`WorldMap.jsx`, `QuestionRunner.jsx`, `answerValidators.js`)
- [x] Verify hint reveal, hint audio trigger, feedback banners, and retry flow

### Stage 9: Full Integration & Functional Build
- [x] Wire `App.jsx` phase router, progress persistence (`localStorage`), and centralized audio controls
- [x] Connect every screen, simulation, and Practice world to real images and narration manifest keys
- [x] Verify `npm run build` succeeds cleanly

### Stage 10: Testing, Debugging & Packaging
- [x] Write and pass Vitest + React Testing Library tests (`tests/audio`, `tests/practice`, `tests/simulations`, `tests/components`)
- [x] Run `scripts/validate_assets.js` (100/100 questions, 13/13 images, 0 leaked keys)
- [x] Verify `.env` is excluded and no secrets exist in codebase
- [ ] Run `--strict-audio` check once MP3s are generated with a valid `ELEVENLABS_API_KEY`
