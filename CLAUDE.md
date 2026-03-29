# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dependencies
npm run dev       # Start dev server at http://localhost:3000 (auto-opens browser)
npm run build     # Build to ./build/
```

No test runner, TypeScript compiler check, or linter is configured in this project.

## Architecture

Single-page React + TypeScript game built with Vite + SWC.

**Entry point:** `src/main.tsx` → `src/App.tsx`

`App.tsx` contains all game logic as a single component:
- `Box` interface: `{ id, isOpen, hasTreasure }`
- State: `boxes[]` (3 boxes), `score`, `gameEnded`
- Game flow: random treasure assignment → click to open boxes → score update → game over when treasure found or all boxes opened (+$100 for treasure, -$50 for skeleton)
- Animations via `motion/react` (the `motion` package, not `framer-motion`)

**Static assets:**
- `src/assets/` — chest images (`treasure_closed.png`, `treasure_opened.png`, `treasure_opened_skeleton.png`, `key.png`)
- `src/audios/` — sound effects (`chest_open.mp3`, `chest_open_with_evil_laugh.mp3`)
- `src/results/` — result state images (`key_hover.png`)
- Asset imports use a `figma:asset/` protocol (e.g., `import img from 'figma:asset/treasure_closed.png'`), resolved to `src/assets/` via aliases in `vite.config.ts`

**UI layer:** `src/components/ui/` contains shadcn/ui components (Radix UI + Tailwind). `src/components/figma/ImageWithFallback.tsx` is a Figma-specific image wrapper.

**Styling:** Tailwind CSS via `src/index.css` and `src/styles/globals.css`. Path alias `@` maps to `src/`.

**Vite config note:** `vite.config.ts` includes versioned package aliases (e.g., `'vaul@1.1.2': 'vaul'`) — this is a Figma-generated pattern; do not remove them.
