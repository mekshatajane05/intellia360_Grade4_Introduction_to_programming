# Design System — Intellia360 Grade 4, Module 1

## 1. Design Philosophy
Grade 4 students (ages 9–10) thrive in interfaces that feel **warm, curious, playful, and uncluttered**:
- **One Clear Focus Per Screen:** Avoid dense walls of text. Keep instructional copy to 1–3 short sentences per card.
- **Tactile & Encouraging:** Rounded corners, clear button states, immediate cheerful feedback, and zero harsh error styling.
- **Accessible by Default:** High contrast (WCAG AA+), generous touch targets (minimum `48px × 48px` for primary actions), and full keyboard accessibility.

---

## 2. Color Palette (Planned Tokens)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-bg-canvas` | `#F4F8FF` | Soft sky-tinted learning canvas |
| `--color-surface` | `#FFFFFF` | Primary cards, story frames, question panels |
| `--color-primary` | `#2563EB` | Primary CTAs ("Next", "Run Code", "Check Answer") |
| `--color-primary-hover` | `#1D4ED8` | Primary hover/active state |
| `--color-secondary` | `#7C3AED` | Python / Bot magic accents & highlights |
| `--color-accent-sun` | `#F59E0B` | Stars, badges, Wonder prompts, Hints |
| `--color-success` | `#16A34A` | Correct answer & mission completion |
| `--color-success-bg` | `#DCFCE7` | Gentle success banner background |
| `--color-retry` | `#EA580C` | Warm "Try Again" guidance (never intimidating red) |
| `--color-retry-bg` | `#FFEDD5` | Gentle retry banner background |
| `--color-text-main` | `#0F172A` | Body & heading text (high contrast) |
| `--color-text-muted` | `#475569` | Secondary labels & captions |
| `--color-code-bg` | `#1E293B` | Friendly dark slate mini-console for `print()` / `input()` |
| `--color-code-text` | `#E2E8F0` | Readable console output text |

---

## 3. Typography
- **Headings:** `'Nunito'` or `'Fredoka'` (rounded, friendly geometric sans; system fallback `'Segoe UI', sans-serif`)
- **Body UI:** `'Nunito'` / `'Inter'` at `18px` base size (`1.125rem`) with `1.6` line height for effortless Grade 4 reading.
- **Code Blocks (`print()`, `input()`):** `'JetBrains Mono'` or `'Fira Code'` (fallback `Consolas, monospace`) at `18px–20px` with syntax color-coding so strings (`"Hello!"`) and commands (`print`) are visually distinct.

---

## 4. Layout & Responsiveness
- **Target Viewports:** Desktop/Laptop (`1280×800+`), Chromebooks (`1024×768`), and Tablets (`768×1024`).
- **Fixed Shell Structure:**
  1. **Top Bar (`64px`):** Module title, 6-phase progress stepper, global Mute/Replay Audio button, Home/World switcher.
  2. **Stage Canvas (Flexible Center):** Centered card (`max-width: 1040px`) holding the illustration, simulation, or Practice question without vertical scroll traps.
  3. **Bottom Action Bar (`72px`):** Back button, Hint trigger (where applicable), and Primary Next/Check action.

---

## 5. Motion & Micro-interactions
- Subtle, purposeful transitions (`200ms–350ms ease-out`) for slide swaps, robot wave animations, and star celebrations.
- Respect `prefers-reduced-motion: reduce` by disabling bouncy/parallax transforms.
- Animations never block button clicks or desynchronize audio playback.

---

## 6. Core Reusable Components Plan
- `ModuleShell`: Top stepper + centered stage + bottom nav bar.
- `AudioControlBar`: Play/Pause/Replay narration + mute toggle + animated speaking indicator synced to `AudioController`.
- `MascotBubble`: Friendly robot guide ("Byte" / "Pip") delivering Grade 4 explanations alongside audio narration.
- `CodeBlockDisplay`: Kid-friendly Python snippet viewer with highlighted `print()` / `input()` tokens.
- `InteractiveImageMap`: Responsive image container with normalized SVG/percentage clickable zones for visual selection tasks.
- `FeedbackBanner`: Accessible live-region (`aria-live="polite"`) showing encouraging feedback and retry prompts.
