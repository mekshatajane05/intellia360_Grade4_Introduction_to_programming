# Intellia360 — Grade 4, Module 1

**Topic:** Introduction to Coding, Programming & Python + Greeting Bot  
**Target Audience:** Grade 4 Students (Ages 9–10, Beginner Level)  
**Tech Stack:** React 18 + Vite + Vitest + React Testing Library

---

## Features Implemented

- **6-Phase Interactive Learning Journey:**
  1. **Intro:** Welcomes learners with Pip the Robot, learning objectives, and a real-life coding example.
  2. **Wonder Lab:** 4 interactive activities covering step sequencing, spotting silly instructions, predicting order swaps, and an SVG-aligned interactive scene for identifying coded devices.
  3. **Story (7 Illustrated Slides):** Gradually introduces coding, programming, algorithms, programming languages, Python, `print()`, and `input()`.
  4. **Simulations (3 Working Labs):**
     - *Simulation A:* Drag/button Algorithm Sequencer to water a classroom plant.
     - *Simulation B:* Safe educational Python `print()` Command Explorer (`src/utils/pythonSimulator.js`, clearly scoped to Module 1 commands).
     - *Simulation C:* Interactive Greeting Bot Workshop combining `name = input("What is your name?")` and `print("Hello", name)`.
  5. **Practice Arena (10 Worlds × 10 Questions = 100 Unique Questions):** Supports multiple-choice, output prediction, sequence ordering, fill-in-code, and clickable image selection, with per-question hints, feedback, and retries.
  6. **Reflection & Badge:** Live progress summary, 3-question final check, and Junior Python Coder badge.
- **Centralized `AudioController` (`src/audio/AudioController.js`):** Single-channel playback, synchronous `stopAll()` on phase/slide/question/hint navigation, monotonic `navigationEpoch` & `playbackToken` cancellation of stale/skipped clips, rapid-click deduplication, and silent preloading.

---

## Visual & Audio Asset Status

- **Images (`public/assets/images/`):** 13/13 assets present and validated (6 AI-generated illustrations + 7 custom SVG vector illustrations).
- **ElevenLabs MP3 Narration (`public/assets/audio/`):** 232 narration entries are mapped in `src/data/audioManifest.js` (Voice ID `Xb7hH8MSUJpSbSDYk0k2`, including 100 question and 100 hint clips). **0 MP3 files are currently generated on disk** because no private `ELEVENLABS_API_KEY` is configured in `.env`.

---

## Setup & Commands

```bash
cd Grade_4/Module_1

# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Run automated tests
npm test

# 4. Validate Practice questions, images, hitboxes & key security
npm run assets:validate

# 5. Generate ElevenLabs MP3 files offline (requires your private key)
cp .env.example .env
# Edit .env and set ELEVENLABS_API_KEY=<your_real_key>
npm run audio:generate
node scripts/validate_assets.js --strict-audio

# 6. Build for production
npm run build
```
