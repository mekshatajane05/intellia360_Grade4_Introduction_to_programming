# ElevenLabs Audio Generation & Playback Plan

## 1. Configuration & Security Rules
- **Voice ID:** `Xb7hH8MSUJpSbSDYk0k2`
- **API Key Handling:**
  - `.env.example` defines `ELEVENLABS_API_KEY=YOUR_API_KEY` as a placeholder only.
  - Real key is stored strictly in a local, gitignored `.env` file during offline audio generation.
  - **Never** commit `.env`, embed the API key in `src/`, `public/`, or ship it in the final ZIP.
- **Delivery Format:** Pre-generated static `.mp3` files under `public/assets/audio/` (offline generation via `scripts/generate_audio.js`). Zero runtime API calls from the browser.

---

## 2. Audio Inventory Breakdown

| Category | Folder | Estimated Files | Naming Convention |
| :--- | :--- | :--- | :--- |
| Intro Phase | `public/assets/audio/intro/` | ~3 | `intro_01_welcome.mp3`, ... |
| Wonder Phase | `public/assets/audio/wonder/` | ~4 | `wonder_01_prompt.mp3`, ... |
| Story Phase | `public/assets/audio/story/` | ~7–10 | `story_slide_01.mp3` ... `story_slide_07.mp3` |
| Simulation Phase | `public/assets/audio/simulation/` | ~16–24 | `sim_lab1_intro.mp3`, `sim_lab3_success.mp3`, ... |
| Practice — World Intros | `public/assets/audio/practice/worlds/` | 10 | `w01_intro.mp3` ... `w10_intro.mp3` |
| Practice — Questions | `public/assets/audio/practice/questions/` | **100** | `w01_q01_question.mp3` ... `w10_q10_question.mp3` |
| Practice — Hints | `public/assets/audio/practice/hints/` | **100** | `w01_q01_hint.mp3` ... `w10_q10_hint.mp3` |
| Practice — Shared Feedback | `public/assets/audio/practice/feedback/` | ~6–10 | `fb_correct_01.mp3`, `fb_retry_01.mp3`, ... |
| Reflection Phase | `public/assets/audio/reflection/` | ~3 | `reflection_01_summary.mp3`, ... |

**Practice Narration Minimum Guarantee:** 100 individual question MP3s + 100 individual hint MP3s = **200 dedicated Practice MP3 files**, plus phase/simulation narrations.

---

## 3. Child-Friendly Pronunciation & Delivery Guidelines
To keep ElevenLabs output natural and crystal clear for 9–10-year-olds:
- Use `eleven_multilingual_v2` (or `eleven_turbo_v2_5` tested against voice `Xb7hH8MSUJpSbSDYk0k2`) with moderate stability (`~0.55–0.65`) and similarity boost (`~0.75`) for warm, consistent pacing.
- Spell code terms for natural speech in narration scripts when needed (e.g., `"the print command"` instead of reading raw punctuation `print open parenthesis close parenthesis` unless teaching the brackets intentionally).
- Keep sentences short (10–18 words) with commas/periods for gentle breathing pauses.

---

## 4. Centralized `AudioController` Architecture (`src/audio/AudioController.js`)

To guarantee **zero overlapping voices**, **zero stale queued audio**, and **no skipped-phase playback**:

1. **Single Active Channel:**
   - Holds one primary `HTMLAudioElement` reference (`currentAudio`) for narration.
2. **Monotonic `playbackToken`:**
   - Every `play(audioId, options)` increments `this.playbackToken` (or reads the current `navigationEpoch`).
   - Calling `stopAll()` increments `this.navigationEpoch`, pauses `currentAudio`, resets `currentAudio.currentTime = 0`, clears `src`, and detaches event listeners.
3. **Async Race Guard:**
   - Before calling `audio.play()` and inside `.then()` / `oncanplaythrough`, verify `token === this.playbackToken && epoch === this.navigationEpoch`. If mismatched (e.g., user clicked Next rapidly or skipped a phase), discard immediately without playing.
4. **Deduplication Guard:**
   - Ignore duplicate rapid clicks for the exact same `audioId` within a short debounce window (`250ms`) unless `forceReplay: true` is passed by the Replay button.
5. **Skipped Phase Guard:**
   - Narration triggers only from the currently mounted active phase/question ID matched against `navigationEpoch`. Unmounted or skipped phases never enqueue audio.
6. **Manifest Resolution & Fallback:**
   - Resolves `audioId` via `audioManifest`. Logs a clean dev warning if an unmapped ID is requested and notifies UI state (`isPlaying`, `activeAudioId`, `isMuted`) via subscription listeners.

---

## 5. Offline Generation & Verification Workflow
1. Author all narration entries in `src/data/audioManifest.js` (`id`, `path`, `text`, `category`).
2. Run `node scripts/generate_audio.js` (supports `--dry-run`, `--only=practice`, `--skip-existing`, rate-limit backoff).
3. Script reads `ELEVENLABS_API_KEY` from `.env`, calls ElevenLabs TTS endpoint for `Xb7hH8MSUJpSbSDYk0k2`, and writes MP3s to `public/assets/audio/...`.
4. Run `node scripts/validate_assets.js` to confirm **every** entry in `audioManifest` and every question/hint reference in `practiceWorlds` exists as a non-empty `.mp3` file on disk.
