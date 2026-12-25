# Flashcard Coach

An ai-space spec-2 app made inside ai-space. This directory is its source; what runs is the installed
package, made from it by `space app build flashcard-coach`.

## Architecture & Layout

- `space.yaml` — spec-2 manifest (`version: 0.1.0`, `i18n.zh`, `widgets.recent` at `/api/widget`, `model` tags, `backup`, `offline`, `launch.idleTimeoutMs: 1800000`). Never bump `version` by hand: `space app build` raises the patch version.
- `server.ts` — Bun loopback server (`127.0.0.1`, `PORT`, `idleTimeout: 255`, `development: false`), serves bundled `public/index.html`, `/healthz`, and the REST/AI APIs.
- `model.ts` — `ask(prompt, { tag, system })` calls the Space's model service (`/api/model/run`) with fetch timeout disabled. Tags: `generate`, `quiz`, `grade`, `hint`.
- `src/sm2.ts` — pure SM-2 spaced-repetition scheduler (ratings `1` Again / `2` Hard / `3` Good / `4` Easy), bilingual interval previews, mastery classification (`new`, `learning`, `mastered`).
- `src/db.ts` — `bun:sqlite` persistence (`$SPACE_APP_DATA_DIR/flashcard-coach.db`, fallback `./.data/flashcard-coach.db`): decks, cards, SM-2 state, review logs, daily streak & goal analytics, one-time bilingual starter deck seed, and `/api/widget` payload builder.
- `src/ai.ts` — prompts and resilient JSON extraction/fallbacks for flashcard generation (`generate`), situational quiz (`quiz`), answer grading (`grade`), and memorable mnemonics (`hint`), preserving source language.
- `src/transfer.ts` — JSON (`flashcard-coach/v1`) and Anki-compatible TSV export/import utilities.
- `src/api.ts` — framework-free HTTP router (`createApiHandler(store, askFn)`) used by `server.ts` and integration tests, returning graceful `503 AI_UNCONFIGURED` / `502 AI_ERROR` responses when AI is unavailable.
- `public/index.html`, `public/style.css`, `public/app.ts` — full-bleed Warm Tactile Study Paper / Index-Card Atelier SPA bundled by Bun's HTML import.
- `icon.svg` — 64×64 warm forest-teal & cream layered index-card icon with golden spark.
- `test/` — `bun:test` suites (`sm2.test.ts`, `db.test.ts`, `ai.test.ts`, `transfer.test.ts`, `api.test.ts`).

## Verification

Run tests from this directory:

```sh
bun test
```

## Rules

- **Bun built-ins only** (`Bun.serve`, `bun:sqlite`, `Bun.file`, `fetch`, `node:fs`, `node:path`). No `node_modules` or external packages.
- **Portable paths.** Use `import.meta.dir`; never use `new URL(..., import.meta.url).pathname`.
- **Usage & Fix this.** Keep the runtime-injected `/_space/usage.js` and `/_space/feedback.js` scripts in `public/index.html`.
- **Models.** Always call through `model.ts` with a `tag` (`generate`, `quiz`, `grade`, `hint`). Never hardcode a model ID.
- **Timeouts.** Keep `idleTimeout: 255` in `server.ts` and `timeout: false` in `model.ts`.
- **Full-bleed & Phone width.** Edge-to-edge `100dvh` layout split by 1px rules (no outer card/frame). Check both `1440px` and `375px` widths in both languages and both themes with zero horizontal overflow.
- **Chinese and English.** Every visible string, `title`, `placeholder`, and `aria-label` goes through `MESSAGES` + `t()` in `public/app.ts` (`data-i18n` for static nodes in `index.html`). Keep the `中 / EN` toggle and `<head>` pre-paint script.
- **Warm Paper Atelier Theme.** Keep the `system → light → dark` button and dual dark-token blocks (`@media (prefers-color-scheme: dark)` and `:root[data-theme="dark"]`) in `public/style.css`.
- **System bar.** Inside ai-space the page's header folds away and the panel's one bar stands over it.
  Every control in the header the person needs carries `data-space-item` (`="main"` for the main
  action, `="back"` for the way out of what is open), or it cannot be reached there; the logo, the name,
  中 / EN and the theme button do not. Keep the `bar.js` line in `<head>` and the `space-bar` listener in
  `app.ts` (docs/app-spec.md#the-system-bar in ai-space).
- **No fixed hosts.** Relative URLs in the browser, `SPACE_API_URL` on the server.
