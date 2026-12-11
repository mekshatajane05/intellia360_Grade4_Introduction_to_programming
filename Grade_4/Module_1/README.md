# Intellia360 — Grade 4, Module 1

**Topic:** Introduction to Coding, Programming & Python + Greeting Bot  
**Target Audience:** Grade 4 Students (Ages 9–10, Beginner Level)  
**Tech Stack:** React + Vite (Greenfield setup; no pre-existing reference project was present in the workspace)

---

## Overview

Intellia360 Grade 4, Module 1 introduces young learners to what coding and programming mean, how step-by-step instructions form algorithms, why humans use programming languages like Python, and how to use `print()` and `input()` to build their very own **Greeting Bot**.

The module is designed around a child-friendly, story-driven learning journey featuring:
- Interactive learning phases (**Intro**, **Wonder**, **Story**, **Simulation**, **Practice**, **Reflection**)
- Hands-on, age-appropriate Python `print()` & `input()` simulations and a Greeting Bot builder
- 10 Practice Worlds × 10 unique questions (100 questions total) with individual hints and retry flows
- Pre-generated, centralized ElevenLabs voice narration (`Xb7hH8MSUJpSbSDYk0k2`) with strict overlap/stale-audio prevention
- Cohesive custom visual assets with accurate interactive hitboxes

---

## Workspace Status

> **Current Phase:** Planning & Initial Setup (Stage 1 & Stage 2 Foundation)  
> Full module UI, simulation logic, audio MP3s, and image assets are **not yet implemented** pending architecture review.

---

## Documentation Index

| Document | Purpose |
| :--- | :--- |
| [PROJECT_PLAN.md](./PROJECT_PLAN.md) | 10-stage development plan with deliverables, dependencies, and completion criteria |
| [REQUIREMENTS.md](./REQUIREMENTS.md) | Functional, pedagogical, audio, visual, security, and technical requirements |
| [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) | Phased roadmap, milestone schedule, and interactive development checklist |
| [docs/architecture.md](./docs/architecture.md) | System architecture, component hierarchy, state flow, and multi-module extensibility |
| [docs/design_system.md](./docs/design_system.md) | Grade 4 UI/UX design system, typography, color palette, motion, and accessibility |
| [docs/learning_flow.md](./docs/learning_flow.md) | Pedagogical progression across Intro, Wonder, Story, Simulation, Practice, and Reflection |
| [docs/audio_plan.md](./docs/audio_plan.md) | ElevenLabs offline MP3 generation workflow, manifest structure, and AudioController design |
| [docs/image_asset_plan.md](./docs/image_asset_plan.md) | Visual identity, asset inventory, hitbox mapping spec, and verification rules |
| [docs/testing_plan.md](./docs/testing_plan.md) | Unit, integration, audio-race, hitbox, and UX testing strategy |

---

## Planned Scripts (Once Dependencies Are Installed)

```bash
# Install dependencies (Stage 9)
npm install

# Run local development server
npm run dev

# Run automated test suite
npm run test

# Generate ElevenLabs MP3 narrations offline (requires ELEVENLABS_API_KEY in .env)
npm run audio:generate

# Verify all audio and image manifests against files on disk
npm run assets:validate
```
