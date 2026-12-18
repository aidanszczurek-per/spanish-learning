# ¡Vamos!: notes for Claude

A Spanish practice web app for Aidan (B1, studied at Lacunza IH San Sebastián; lives in Spain). Fun class-style games against bots plus a 20-day plan, one topic per day. The app is `index.html` (all screens and games), `js/core.js` (conjugation engine, answer checking, bots) and `content/*.js` (verbs, gap-fills, vocab, plan). Notes live in `notes/`. The user is on Windows and uses PowerShell.

**Before working on a feature, search `notes/code-map.md` for its section.** Game rules: `notes/design-doc.md`. Adding content: `notes/content-guide.md`. Full staged plan and extra game ideas: `notes/plan.md`.

## Commands for the user
- **End of every finished task that changed files:** the last message ALWAYS ends with ONE command set, unasked, with a short commit message, then the one-line check (wait 1 to 2 minutes, open https://aidanszczurek-per.github.io/spanish-learning/ , Ctrl+F5).
- The set ALWAYS starts with `cd C:\Users\Aidan\Repos\spanish-learning` (the user's PowerShell pre-fills old commands), then `git add -A`, `git commit -m "<msg>"`, `git push`.
- There is no build step and no password: GitHub Pages serves this repo as it is (public repo, branch `main`, root folder).
- No `Co-Authored-By` or other attribution lines in commit messages. Never commit or push for the user; give them the commands.
- Bump `BUILD` in `index.html` (date · version) with every change so the user can see the update arrived (shown on the home screen and in Ajustes).

## Token budget (the user hits usage limits)
- Before a task likely to use a lot of tokens, STOP and warn first: say roughly why it is expensive, suggest a cheaper way, wait for a go-ahead (big content batches, many screenshots, anything over about 15 tool calls).
- Never launch subagents unless the user asks for one by name.
- Read only the parts of big files you need: search first, then read a line range. Never read all of `index.html`.
- Keep command output short.

## Standing rules
- **Spanish from Spain:** vosotros, pretérito perfecto for "hoy / esta semana", Spain vocabulary (piso, móvil, ordenador, coger el autobús). Level B1. Explanations ("why" lines) are short and in English; game text is in Spanish.
- **Content is data:** new words, sentences, verbs or days go in `content/*.js`, never inside `index.html`. Run `node Tools/check_content.mjs` after any content or engine change (it has 180+ hand-checked verb forms; add a fixture line for any new irregular verb).
- **Phone first:** no page scroll on game screens (390x844 and 1366x768); tap to select, tap again to confirm for choices; the answer box stays in place so the phone keyboard does not close between questions (update parts of the screen, never redraw the input).
- **Bots:** accuracy comes from `CORE.BOTS` (Fácil ~50%, Normal ~75%, Difícil ~90%); a bot's wrong answer must look like a real learner mistake (`wrongAnswer`). The checker verifies the accuracy.
- **Test mode for EVERY browser test** (`?test`: no sound, fast bots, seeded random, fresh save, `&fuse=ms` for the bomb). New timed pauses use `later()` so test mode skips them; screen changes clear every timer.
- **Tests after changes:** `node Tools/check_content.mjs`; for UI or game changes also `python Tools/test_app.py <folder>` (Playwright + Edge, from a scratch venv) and look at the screenshots. Reduced screenshots: desktop 1366 plus phone portrait, key states only.
- **Animations:** every new animation needs to respect `prefers-reduced-motion` (one global rule covers CSS animations).
- **Saving:** each visitor's settings and practice stay in their own browser's `localStorage` (`vamos.v1`); no accounts, no sharing between devices. Never rename saved fields without a migration in the load code.
- **Keep notes in step:** after any game, content or rule change update `notes/design-doc.md` or `notes/code-map.md`, and add to today's `notes/patch-notes/YYYY-MM-DD.md`.
- **Pictures** (Stage 3, ¿Qué es?): one picture per word in `img/<topic>/`, emoji placeholders until then; no pictures taken from the web.
