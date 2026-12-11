# Requirements Specification — Intellia360 Grade 4, Module 1

## 1. Educational & Pedagogical Requirements
- **Audience:** Grade 4 learners (ages 9–10), beginner level, zero prior coding experience assumed.
- **Core Curriculum Topics (Mandatory):**
  1. Introduction to coding (giving computers clear tasks)
  2. Meaning of programming (writing a set of steps a computer can follow)
  3. Understanding instructions and algorithms (sequence matters)
  4. Introduction to programming languages (how humans talk to computers)
  5. Introduction to Python (a friendly, readable language)
  6. Understanding the `print()` command (showing messages on screen)
  7. Understanding the `input()` command (asking the user for information)
  8. Creating a simple Greeting Bot (combining `input()` and `print()`)
- **Scope Guardrails:**
  - Keep explanations concrete, playful, and analogy-driven (recipes, robot friends, polite greetings).
  - Do **not** introduce advanced Python concepts (no OOP, classes, recursion, decorators, list comprehensions, loops beyond simple conceptual mention if any, or complex data structures).
  - Support retry-friendly mastery learning: mistakes give encouraging hints, never punitive dead ends.

## 2. Technical Stack Requirements
- **Frontend:** React 18+ with Vite.
- **Language:** JavaScript (ES Modules, JSX) with JSDoc / runtime schema validation for educational data.
- **Testing:** Vitest + React Testing Library + jsdom.
- **Modularity:** Isolated within `Grade_4/Module_1/`, structured cleanly so UI primitives, `AudioController`, and schemas can be extracted into a shared `intellia360/shared` layer when future modules are built.

## 3. Audio System Requirements (ElevenLabs)
- **Provider & Voice:** ElevenLabs TTS, Voice ID `Xb7hH8MSUJpSbSDYk0k2`.
- **Generation Mode:** Pre-generated static MP3 files stored in `public/assets/audio/` via offline script (`scripts/generate_audio.js`). No runtime browser calls to ElevenLabs API.
- **Coverage:**
  - Every learning phase screen (Intro, Wonder, Story, Simulation, Practice intro/world intros, Reflection)
  - Simulation instructions, hints, success, and gentle-correction narrations
  - 100 individual Practice question narrations (10 worlds × 10 questions)
  - 100 individual Practice hint narrations (10 worlds × 10 hints)
- **Playback Integrity (Centralized `AudioController`):**
  - Single active audio channel for narration (no overlapping voices).
  - Immediate `stop()` and queue flush on phase change, slide change, world change, or question navigation.
  - Generation token / request ID guard so asynchronous audio loads for skipped or previous phases never start playing late.
  - Deduplication guard preventing double-triggered identical cues.
  - Graceful mute/unmute, replay button, and browser autoplay-policy handling.
- **Security:**
  - API key must **never** appear in `src/`, `public/`, committed files, Git history, or final ZIP.
  - `.env` is gitignored; `.env.example` holds `ELEVENLABS_API_KEY=YOUR_API_KEY` only.

## 4. Visual & Interactive Asset Requirements
- Consistent illustrated look suitable for 9–10-year-old learners.
- Categories: Story slides, learning diagrams, simulation objects, clickable selection scenes, Practice illustrations, and feedback/badge visuals.
- **Hitbox Alignment:** Interactive image selection activities must define clickable regions in normalized coordinates (percentages or SVG viewBox paths) tied directly to the rendered image dimensions so click targets stay accurate across screen sizes.

## 5. Practice Mode Requirements
- **Structure:** 10 distinct themed worlds × 10 unique questions = **100 total questions**.
- **Per-Question Mandatory Fields:**
  - Unique ID, world ID, question number, and concept tag
  - Question prompt text & interaction type
  - Answer options or interaction configuration
  - Deterministic correct answer & validation logic
  - Individual hint text
  - Individual question narration audio path (`audioQuestion`)
  - Individual hint narration audio path (`audioHint`)
  - Tailored correct and incorrect feedback messages
  - Unlimited or guided retry support before advancing

## 6. Verification & Packaging Requirements
- Automated verification script checking that every audio path in manifests/questions maps to an existing `.mp3` file and every image path maps to a real image file.
- Automated tests covering components, simulations, all 100 Practice question schemas/validators, and `AudioController` concurrency/cancellation behavior.
- Final deliverable must not claim ungenerated assets exist or use placeholder logic as final interactions.
