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
- [ ] Implement CSS design tokens (`src/styles/tokens.css`, `global.css`)
- [ ] Build core UI primitives (`Button`, `Card`, `ProgressStepper`, `AudioBar`, `MascotBubble`, `FeedbackBanner`)
- [ ] Verify tablet & desktop responsiveness and WCAG AA color contrast

### Stage 4: Educational Content & Learning-Flow Authoring
- [ ] Finalize full Grade 4 copy for Intro, Wonder, Story (6–8 slides), and Reflection
- [ ] Author narration scripts for every phase screen and transition
- [ ] Review reading level and pedagogical pacing across all 8 concepts

### Stage 5: Simulation & Interactive Activity Development
- [ ] Build Activity 1: Algorithm Sequencer (drag/tap-to-order daily & robot steps)
- [ ] Build Activity 2: Spot the Code / Programmable Object Selector (aligned image hitboxes)
- [ ] Build Simulation 1: `print()` Magic Console (interactive message output + friendly syntax checks)
- [ ] Build Simulation 2: `input()` & Greeting Bot Workshop (name capture + personalized robot reply)

### Stage 6: Visual & Story Image Production
- [ ] Generate/create character illustrations (Mascot Bot & student characters)
- [ ] Generate/create Story slide illustrations
- [ ] Generate/create Activity & Simulation graphics with verified coordinates
- [ ] Generate/create Practice world emblems & question illustrations
- [ ] Validate all image references with `scripts/validate_assets.js`

### Stage 7: ElevenLabs Audio Generation & AudioController
- [ ] Implement centralized `AudioController` (`src/audio/AudioController.js`) with token-based cancellation
- [ ] Finalize complete narration text manifest (Phases + Simulations + 100 Questions + 100 Hints)
- [ ] Implement and dry-run `scripts/generate_audio.js` (Voice ID `Xb7hH8MSUJpSbSDYk0k2`, `.env` API key)
- [ ] Generate all MP3s offline into `public/assets/audio/`
- [ ] Validate 100% MP3 coverage and zero missing paths

### Stage 8: Practice Phase (10 Worlds × 10 Questions)
- [ ] Author World 1–5 datasets (50 questions + 50 hints + audio mappings)
- [ ] Author World 6–10 datasets (50 questions + 50 hints + audio mappings)
- [ ] Implement Practice Engine supporting MCQ, Sequence Order, Fill-in-Code, Output Prediction, and Image Region Pickers
- [ ] Verify hint reveal, hint audio playback, feedback banners, and retry flow

### Stage 9: Full Integration & Functional Build
- [ ] Wire `App.jsx` phase router, module progress persistence (`localStorage`), and sound controls
- [ ] Connect every screen, simulation, and Practice world to real images and MP3 audio
- [ ] Verify `npm run build` succeeds cleanly

### Stage 10: Testing, Debugging & Packaging
- [ ] Write and run Vitest unit tests (`AudioController`, validators, simulation logic, schemas)
- [ ] Write and run React Testing Library integration tests (phase navigation, Practice retry/hint flow)
- [ ] Run `scripts/validate_assets.js` with zero errors
- [ ] Verify `.env` is excluded and no secrets exist in codebase
- [ ] Prepare final clean build/archive
