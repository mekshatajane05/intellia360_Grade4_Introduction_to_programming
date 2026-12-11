# Testing & Verification Strategy — Intellia360 Grade 4, Module 1

## 1. Testing Objectives
Ensure zero functional bugs, 100% educational accuracy, race-free ElevenLabs narration playback, accurate interactive image hitboxes, and zero exposed secrets before final packaging.

---

## 2. Test Layers & Tooling
- **Test Runner:** Vitest (`vitest`, `@vitest/coverage-v8`)
- **UI Testing:** `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`
- **Environment:** `jsdom` with mocked `HTMLAudioElement` for deterministic audio state tests
- **Asset Integrity CLI:** `node scripts/validate_assets.js`

---

## 3. Planned Test Suites (`tests/`)

### A. Audio Controller Tests (`tests/audio/AudioController.test.js`)
- Plays requested MP3 when idle and updates `isPlaying` / `activeAudioId`.
- Stops active audio immediately when a new clip is requested (no overlapping playback).
- Cancels playback and clears pending async loads on phase or question navigation (`stopAll()`).
- Ignores late-resolving audio promises belonging to skipped phases (`navigationEpoch` mismatch).
- Prevents duplicate rapid playback triggers for the same clip unless forced replay is requested.
- Respects global mute state cleanly.

### B. Practice Data & Engine Tests (`tests/practice/practiceWorlds.test.js`, `PracticeEngine.test.jsx`)
- Schema test verifying **exactly 10 worlds × 10 questions = 100 unique questions**.
- Verifies every question has non-empty prompt, validation rule, hint text, `audioQuestion`, `audioHint`, `correctFeedback`, and `incorrectFeedback`.
- Verifies no duplicate question IDs or duplicate audio paths across all 100 questions.
- Tests answering correctly (awards progress/star, shows `correctFeedback`), answering incorrectly (shows `incorrectFeedback`, permits retry), and requesting Hint (reveals hint text + triggers `audioHint`).

### C. Simulation & Activity Tests (`tests/simulations/`)
- **Algorithm Sequencer:** Validates correct sequence passes and scrambled sequence explains why order failed.
- **Interactive Image Selection:** Verifies clicking mapped regions triggers the exact expected `region.id` and validation result; clicking distractor objects gives gentle educational feedback.
- **`print()` Console Lab:** Validates `print("...")` output extraction, handles missing quotes/parentheses gracefully, and never executes unsafe arbitrary `eval()`.
- **Greeting Bot Workshop:** Validates capturing a student name via simulated `input()` and rendering personalized output via `print()`.

### D. UI Component Tests (`tests/components/`)
- `ModuleShell` phase navigation & stepper state transitions.
- `AudioControlBar` replay and mute button accessibility (`aria-label`, keyboard activation).
- `FeedbackBanner` `aria-live` announcements.

---

## 4. Asset & Security Verification (`scripts/validate_assets.js`)
Before Stage 10 completion, `validate_assets.js` will verify:
1. Every entry in `audioManifest` maps to a real `.mp3` file (> 0 bytes) in `public/assets/audio/`.
2. Every `audioQuestion` and `audioHint` across all 100 Practice questions maps to a valid manifest entry and `.mp3` file.
3. Every entry in `imageManifest` maps to a real image file in `public/assets/images/`.
4. Every interactive image region has valid numeric coordinates within its `viewBox`.
5. No occurrences of real ElevenLabs API keys (`sk_...`) exist anywhere in `src/`, `public/`, `scripts/`, or `docs/`.
