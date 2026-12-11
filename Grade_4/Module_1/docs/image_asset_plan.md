# Image & Visual Asset Plan — Intellia360 Grade 4, Module 1

## 1. Visual Identity
- **Art Direction:** Bright, clean, friendly 2D vector/storybook illustration style with soft rounded shapes, warm lighting, and clear silhouettes so 9–10-year-olds immediately recognize objects and emotions.
- **Core Characters:**
  - **Pip the Robot:** Cute rounded blue-and-amber learning robot with expressive digital eyes and a chest display screen (for showing `print()` messages!).
  - **Maya & Leo:** Diverse Grade 4 classmates learning alongside the student.
- **Consistency:** Shared palette matching `docs/design_system.md` (`#2563EB` cobalt blue, `#7C3AED` violet, `#F59E0B` warm amber, `#F4F8FF` soft sky).

---

## 2. Planned Visual Asset Inventory

### A. Characters (`public/assets/images/characters/`)
| Asset ID | Filename | Purpose |
| :--- | :--- | :--- |
| `char_pip_happy` | `pip_happy.png` | Intro, success states, MascotBubble |
| `char_pip_thinking` | `pip_thinking.png` | Wonder phase & Hint panels |
| `char_pip_celebrate` | `pip_celebrate.png` | World completion & Reflection badge |
| `char_pip_confused` | `pip_confused.png` | Wrong-order algorithm comic / gentle retry |
| `char_maya_leo` | `maya_leo_coding.png` | Story & collaboration scenes |

### B. Story Slides (`public/assets/images/story/`)
| Asset ID | Filename | Slide Topic |
| :--- | :--- | :--- |
| `story_01_meet_pip` | `story_01_meet_pip.png` | Meeting Pip the Robot |
| `story_02_what_is_coding` | `story_02_what_is_coding.png` | Coding = clear instructions |
| `story_03_cereal_algorithm` | `story_03_cereal_algorithm.png` | Algorithm order matters (silly robot mix-up) |
| `story_04_languages` | `story_04_languages.png` | Human languages vs. computer languages |
| `story_05_meet_python` | `story_05_meet_python.png` | Friendly Python emblem & readable code |
| `story_06_pip_print` | `story_06_pip_print.png` | Pip holding a `"Hello, World!"` screen sign |
| `story_07_pip_input` | `story_07_pip_input.png` | Pip listening with a speech bubble for your name |

### C. Simulations & Activities (`public/assets/images/activities/`)
| Asset ID | Filename | Activity |
| :--- | :--- | :--- |
| `act_algo_cards` | `algo_wake_up_steps.png` / icons | Algorithm Sequencer step cards |
| `act_room_scene` | `coded_classroom_scene.png` | **Interactive Selection Scene:** Contains smartwatch, tablet, smart speaker, wooden ruler, and paper notebook |
| `act_console_frame` | `pip_bot_screen.png` | Greeting Bot workshop visual backdrop |

### D. Practice & Rewards (`public/assets/images/activities/practice/` or `story/`)
- 10 distinct World Emblem icons (`world_01_emblem.png` ... `world_10_emblem.png`).
- Dedicated Practice question illustrations for visual/image-selection questions (e.g., identifying `print()` vs `input()`, spotting missing quotes, or clicking programmable items).
- Achievement badge / printable-style certificate graphic for Reflection phase.

---

## 3. Selectable Image Region Alignment Specification

Whenever students click or tap objects inside an image (in **Activity 2** or **Practice visual-selection questions**), clickable hitboxes MUST stay 100% aligned with the visual object across all screen sizes:

1. **Coordinate System:** Store regions in normalized percentage coordinates (`0–100`) relative to the image's natural aspect ratio, rendered via an overlaid `<svg viewBox="0 0 1000 600" preserveAspectRatio="none">` locked tightly to the `<img>` container (`aspect-ratio` fixed to the image's exact dimensions).
2. **Schema Format:**
   ```js
   {
     id: "region_tablet",
     label: "Tablet",
     shape: "rect", // or "polygon" / "circle"
     coords: { x: 180, y: 260, width: 170, height: 120 }, // in 1000x600 viewBox units
     isCorrect: true,
     feedback: "Yes! A tablet runs apps built with computer code!"
   }
   ```
3. **Verification Rule:** During Stage 6 & Stage 10, every image-selection activity will be tested with a visual debug overlay mode (`?debugHitboxes=1` in dev) to confirm every clickable region sits squarely over its target illustration before shipping.
