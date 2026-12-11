# System Architecture — Intellia360 Grade 4, Module 1

## 1. Reference Analysis Summary
During workspace inspection, `intellia360/Grade_4/Module_1/` was empty and no reference module, ZIP file, or shared source code existed in the workspace. Accordingly, this architecture establishes a **clean React + Vite baseline** for Intellia360 while keeping domain logic, reusable UI components, and the audio engine cleanly separated so future modules (`Grade_4/Module_2`, `Grade_5/Module_1`, etc.) can reuse them directly.

---

## 2. High-Level Architecture

```text
+-------------------------------------------------------------------+
|                           App.jsx                                 |
|  - ModuleStateProvider (currentPhase, slide/step, progress, mute) |
|  - PhaseRouter (intro -> wonder -> story -> sim -> practice ->    |
|                 reflection)                                       |
+---------------------------------+---------------------------------+
                                  |
         +------------------------+------------------------+
         v                        v                        v
+-----------------+     +------------------+     +------------------+
|  Phase Views    |     |  AudioController |     |  Data & Schemas  |
|  src/phases/    |---->|  src/audio/      |     |  src/data/       |
|  src/simulations|     |  (Singleton +    |     |  - moduleContent |
|  src/practice/  |     |   token guard)   |     |  - audioManifest |
+--------+--------+     +--------+---------+     |  - imageManifest |
         |                       |               |  - practiceWorlds|
         v                       v               +------------------+
+------------------------------------------+
|     Static Assets (public/assets/)       |
|  images/{story,activities,characters}/   |
|  audio/{intro,wonder,story,simulation,   |
|         practice,reflection}/            |
+------------------------------------------+
```

---

## 3. Directory Responsibilities

| Directory | Responsibility |
| :--- | :--- |
| `src/components/` | Reusable UI shell (`ModuleShell`, `TopNav`, `PhaseStepper`, `AudioControlBar`, `MascotDialog`, `FeedbackModal`, `InteractiveImageMap`) |
| `src/phases/` | Top-level learning phase screens (`IntroPhase`, `WonderPhase`, `StoryPhase`, `SimulationPhase`, `PracticePhase`, `ReflectionPhase`) |
| `src/simulations/` | Interactive learning labs (`AlgorithmSequencer`, `ProgrammableObjectsActivity`, `PrintConsoleLab`, `GreetingBotWorkshop`) |
| `src/practice/` | 10-world Practice engine (`WorldMap`, `QuestionRunner`, `HintPanel`, `AnswerWidgets`, `WorldSummary`) |
| `src/data/` | Structured content, `schemas.js` validators, `audioManifest.js`, `imageManifest.js`, and `practiceWorlds/` (Worlds 1–10) |
| `src/audio/` | Centralized `AudioController` class and React hook (`useAudioNavigation`) |
| `src/hooks/` | Reusable hooks (`useModuleProgress`, `useAudio`, `useKeyboardNav`) |
| `src/utils/` | Pure validation helpers (`pythonSyntaxHelper.js`, `answerValidators.js`, `storage.js`) |
| `src/styles/` | CSS custom properties (`tokens.css`) and global base styles (`global.css`) |
| `scripts/` | Offline Node CLI utilities (`generate_audio.js`, `validate_assets.js`) |
| `tests/` | Vitest + React Testing Library test suites mirroring `src/` |

---

## 4. State Management & Navigation Lifecycle

1. **Module State (`useModuleProgress`):**
   - Tracks `currentPhase` (`intro` | `wonder` | `story` | `simulation` | `practice` | `reflection`), sub-step index, completed phases, Practice world progress (`worldId`, `questionIndex`, `attempts`, `stars`), and `isMuted`.
   - Persists safe learner progress in `localStorage` under a module-scoped key (`intellia360:g4:m1:progress`).
2. **Navigation-First Audio Cancellation:**
   - Every phase, slide, simulation step, or question transition calls `audioController.stopAll()` **synchronously before** updating view state or requesting the next clip.
   - An incrementing `sessionToken` ensures any in-flight `audio.play()` promise or preload from a previous/skipped screen aborts silently.

---

## 5. Multi-Grade / Multi-Module Extensibility

To make future Grade 4+ modules easy to build without rewriting core infrastructure:
- **Pure Engine vs. Content Separation:** `AudioController`, `InteractiveImageMap`, `QuestionRunner`, and `ModuleShell` accept declarative config/data props rather than hardcoding Module 1 text.
- **Asset Path Convention:** All assets live under `public/assets/{images|audio}/<phase>/...` and are referenced via manifest IDs, never scattered magic strings.
- **Extraction Ready:** When Module 2 starts, `src/components/`, `src/audio/`, and `src/practice/` engine components can be lifted cleanly into `intellia360/shared/` with zero changes to Module 1 data schemas.
