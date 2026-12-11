# Project Plan — Intellia360 Grade 4, Module 1

**Topic:** Introduction to Coding, Programming & Python + Greeting Bot  
**Status:** Stage 1 Complete; Stage 2 Initial Setup in Progress (Pending Architecture Review)

---

## Workspace & Reference Findings (Stage 1 Baseline)

An inspection of `c:\Users\samik\OneDrive\Desktop\intellia360` showed:
- Only empty directories `Grade_4/` and `Grade_4/Module_1/` existed at project start.
- **No reference module, ZIP archive, existing source code, audio docs, or design files** were present in the workspace.
- Local runtime available: Node `v24.19.0`, npm `11.17.0`, Git `2.55.0`.

Because no reference implementation exists in the workspace, this plan establishes a clean, modular **React + Vite** architecture designed so future grades and modules (`Grade_4/Module_2`, `Grade_5/Module_1`, etc.) can share patterns or extract shared packages cleanly.

---

## 10-Stage Development Plan

### Stage 1: Workspace and Reference Analysis
- **Objective:** Audit existing files, dependencies, reference modules, and environment capabilities before creating any code.
- **Deliverables:**
  - Complete workspace inventory and environment check
  - Gap analysis confirming what can be reused vs. built from scratch
- **Dependencies:** Access to `intellia360/` workspace.
- **Completion Criteria:**
  - [x] Workspace fully scanned; absence of reference project documented honestly.
  - [x] Node/npm/Git versions verified.
  - [x] Initial baseline documented in `PROJECT_PLAN.md` and `docs/architecture.md`.

### Stage 2: Project Architecture and Folder Planning
- **Objective:** Finalize directory layout, package configuration, environment templates, module boundaries, and data contracts.
- **Deliverables:**
  - Finalized `Grade_4/Module_1/` folder tree
  - `package.json`, `.env.example`, `.gitignore`
  - `docs/architecture.md` and core data schemas in `src/data/schemas.js`
- **Dependencies:** Stage 1 complete.
- **Completion Criteria:**
  - [ ] Architecture reviewed and approved by stakeholder.
  - [ ] All directories, config files, and data contracts verified on disk.

### Stage 3: UI/UX and Design System Preparation
- **Objective:** Define child-friendly Grade 4 visual tokens, responsive layout rules, kid-safe typography, color contrast, and reusable UI primitives.
- **Deliverables:**
  - `docs/design_system.md`
  - Planned design tokens (`src/styles/tokens.css`), typography, mascot/character framing, and accessible button/card patterns
- **Dependencies:** Stage 2 architecture approval.
- **Completion Criteria:**
  - Design tokens finalized with WCAG AA contrast compliance and touch-friendly tap targets (>= 44px).
  - Reusable shell components (Navigation Header, Progress Bar, Audio Controls, Mascot Dialog, Feedback Banner) specified.

### Stage 4: Educational Content and Learning-Flow Planning
- **Objective:** Script age-appropriate educational content covering all required concepts without introducing advanced Python topics.
- **Deliverables:**
  - `docs/learning_flow.md`
  - Complete phase scripts: Intro, Wonder, Story, Simulation, Practice bridge, Reflection
  - Verified Grade 4 readability and conceptual scaffolding (`coding -> programming -> instructions/algorithms -> languages -> Python -> print() -> input() -> Greeting Bot`)
- **Dependencies:** Stage 2 & Stage 3.
- **Completion Criteria:**
  - All 8 core learning concepts mapped across phases.
  - Every screen has finalized on-screen copy and narration script.

### Stage 5: Simulation and Activity Planning
- **Objective:** Design hands-on interactive activities and the safe simulated Python Greeting Bot playground.
- **Deliverables:**
  - Detailed interaction specs for:
    1. *Algorithm Sequencer* (ordering everyday & robot instructions)
    2. *Image Object Selection* (identifying programmable devices/components with exact coordinate/SVG region alignment)
    3. *`print()` Console Lab* (guided message printing with friendly syntax feedback)
    4. *`input()` & Greeting Bot Builder* (capturing user name and generating personalized robot greetings)
- **Dependencies:** Stage 3 & Stage 4.
- **Completion Criteria:**
  - Deterministic validation rules, edge-case handling (empty input, missing quotes, wrong order), and audio cue triggers defined for every simulation.

### Stage 6: Story Image Requirements
- **Objective:** Plan every visual asset needed across Story, Activities, Characters, and Practice Worlds with consistent style and exact hitbox alignment.
- **Deliverables:**
  - `docs/image_asset_plan.md`
  - Complete image manifest (`imageManifest`) listing IDs, prompts, aspect ratios, target folders, and selectable region coordinates where applicable
- **Dependencies:** Stage 4 & Stage 5.
- **Completion Criteria:**
  - Every story slide, simulation item, mascot pose, and practice visual has a registered manifest ID and prompt.
  - Selectable region polygons/bounding boxes specified in normalized percentage/SVG coordinates.

### Stage 7: ElevenLabs Audio Generation and Integration Planning
- **Objective:** Establish the offline MP3 narration pipeline using Voice ID `Xb7hH8MSUJpSbSDYk0k2` and design the race-free centralized `AudioController`.
- **Deliverables:**
  - `docs/audio_plan.md`
  - `scripts/generate_audio.js` (reads `ELEVENLABS_API_KEY` from `.env`, never hardcoded)
  - `scripts/validate_assets.js`
  - Complete narration script manifest covering phases, simulations, 100 Practice questions, and 100 Practice hints
- **Dependencies:** Stage 4, Stage 5, Stage 8 content scripts.
- **Completion Criteria:**
  - Zero API keys in source or repo history.
  - Centralized `AudioController` specification prevents overlaps, cancels stale playback on navigation, and ignores skipped-phase audio.
  - Offline generation & validation scripts ready to produce and verify 100% of MP3 files.

### Stage 8: Practice Phase with 10 Worlds and 100 Questions
- **Objective:** Author and structure 10 themed Practice Worlds × 10 unique questions (100 questions total) reinforcing every Module 1 concept.
- **Deliverables:**
  - Structured question data schema (`src/data/schemas.js`)
  - 10 world datasets (100 questions, 100 hints, 100 question audio IDs, 100 hint audio IDs, validation logic, retry state, and tailored correct/incorrect feedback)
- **Dependencies:** Stage 4 & Stage 7 naming conventions.
- **Completion Criteria:**
  - Exactly 100 unique questions across 10 worlds validated against schema.
  - Every question has non-empty hint, feedback, validation rule, question audio key, and hint audio key.

### Stage 9: Functional Development
- **Objective:** Install dependencies, generate/integrate visual and MP3 assets, and implement the React + Vite application, centralized audio engine, phases, simulations, and 100-question Practice mode.
- **Deliverables:**
  - Working React + Vite application under `src/`
  - All generated visual assets under `public/assets/images/`
  - All pre-generated MP3s under `public/assets/audio/`
- **Dependencies:** Approval of Stage 2 architecture + completion of Stages 3–8 assets and data.
- **Completion Criteria:**
  - All learning phases, simulations, Greeting Bot, and 10 Practice Worlds implemented with zero placeholder interactions.
  - Production build (`npm run build`) completes with zero errors.

### Stage 10: Testing, Debugging, and Final Packaging
- **Objective:** Verify functionality, audio synchronization, hitbox accuracy, responsiveness, and security before packaging.
- **Deliverables:**
  - `docs/testing_plan.md` executed with automated Vitest + Testing Library suite under `tests/`
  - Asset validation report (`validate_assets.js` passing 100%)
  - Clean distribution archive excluding `.env`, secrets, and `node_modules`
- **Dependencies:** Stage 9 complete.
- **Completion Criteria:**
  - All automated unit, integration, audio-navigation, and Practice validation tests pass.
  - Manual QA across desktop/tablet viewports confirms zero overlapping audio, zero missing assets, and zero exposed secrets.
