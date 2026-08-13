# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

An Arkanoid/Breakout clone built with plain HTML, CSS, and JavaScript — **zero dependencies**. No framework, no bundler, no package manager. Anyone should be able to open the game and play it directly.

**Current state:** nothing is implemented yet. There is no `index.html`, no game loop, no build tooling — only assets and the spec-driven workflow described below. The first real work in this repo will come from running `/spec` to define an MVP spec, then `/spec-impl` to build it.

Since there's no build system, there are no lint/test/build commands to run. Once game code exists, verify changes by opening the HTML file directly in a browser (no dev server required unless one gets introduced later).

## Workflow: spec-driven development

This repo uses two custom skills (from `Klerith/fernando-skills`, pinned in `skills-lock.json`) that structure all feature work:

- **`/spec`** — interactively designs a spec through clarifying questions, then writes it to `specs/NN-slug.md` in `Draft` state. Never write code during this flow.
- **`/spec-impl NN-slug`** — implements a spec, but only once its state is manually changed to `Approved`. It creates a branch `spec-NN-slug`, then implements the plan one step at a time, pausing for review after each step. Never commits automatically.

Practical implications for any coding session in this repo:

- If `specs/` doesn't have an approved spec covering the requested change, prefer routing through `/spec` first rather than improvising an implementation from scratch.
- Don't jump ahead of the spec's implementation plan or commit on the user's behalf — both skills are explicit that stepwise confirmation and commits are the user's call.
- `specs/.spec-config.yml` (created by `/spec` on first use) controls whether `/spec-impl` auto-creates its branch (`AutoCreateBranch: true` by default).

## Assets

- `assets/assets/spritesheet-breakout.png` — the sprite sheet image.
- `assets/assets/spritesheet.js` — sprite-drawing helper, already written and ready to use once game code exists:
  - `loadSpritesheet(cb)` — loads the PNG onto an offscreen canvas and invokes `cb` once ready (safe to call multiple times; queues callbacks until loaded).
  - `drawSprite(ctx, name, x, y, w, h)` — draws a sprite by name onto a canvas context. Names are looked up in `SPRITES` (`paddle`, `ball`) or, for blocks, prefixed with `block_` (e.g. `block_red`, `block_cyan`) which map into `SPRITES.blocks`.
  - `drawFrame(ctx, frame, x, y, w, h)` — draws a raw `{sx, sy, sw, sh}` frame directly, used for animations like `EXPLOSION_FRAMES` (per-color 4-frame explosion animations, `EXPLOSION_DURATION = 150`ms).
  - **Note:** `loadSpritesheet` hardcodes the image path as `'assets/spritesheet-breakout.png'` (relative, single `assets/` level). Given the actual file lives at `assets/assets/spritesheet-breakout.png`, the eventual `index.html`/entry point needs to live inside the top-level `assets/` directory (or the path in `spritesheet.js` needs updating) for image loading to work.
- `assets/assets/sounds/ball-bounce.mp3`, `assets/assets/sounds/break-sound.mp3` — sound effects for paddle/wall bounces and block breaks.
- `assets/__MACOSX/` is a leftover artifact from unzipping the asset archive on macOS — not part of the actual asset set.
