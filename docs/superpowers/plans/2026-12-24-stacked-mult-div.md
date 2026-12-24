# Stacked multiplication and division Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Multiplication and division with a 2+ digit factor are drawn stacked, like addition: multiplication as a column with carry boxes, division as short division with answer boxes over the dividend digits and remainder boxes.

**Architecture:** One pure predicate `isStacked(p)` in core decides which problems stack. Stacked multiplication reuses `renderColumnProblem` (scratch row, operands, rule, answer row) with a fixed answer width. Stacked division is a new view file with the same row/cell CSS. No change to entry, scoring, levels, hints, progress or the save.

**Tech Stack:** TypeScript, Vite, Vitest (jsdom for views), Playwright layout scripts in `.context/playwright/`.

**Spec:** `docs/superpowers/specs/2026-12-24-stacked-mult-div-design.md` (approved 2026-12-24). Research: `docs/research/2026-12-24-stacked-division-and-multiplication.md`.

## Global Constraints
- Only the final answer is scored; carry and remainder boxes are optional and never checked.
- Facts and anything x10 / x100 (and the division that undoes it) stay on one line; today that means multiplication and division levels 1-6 and 9 stay horizontal, levels 7-8 stack. The rule is by the numbers, not the level number.
- Answer entry is unchanged: `pressKey` fills from the right and replaces a lone `0` (so `0` then `2` is `2`). No greyed boxes, no left-to-right mode.
- The answer box count stays the fixed `maxAnswerLength(p)` (multiplication 3 at level 7, 4 at level 8; division 2 at level 7, 3 at level 8, equal to the dividend's digits).
- `targetMs`, generation, levels, hints, pictures, progress version and storage do not change.
- Keep `data-role="top" | "bottom" | "op"` on the dividend/factor, the divisor/multiplier and the operator in every layout: `.context/playwright/shots.mjs` and several tests read them (`op` text is `×` or `÷`).
- Hint ghost digits are numbered by place from the right (`data-col`); the stacked layouts must keep `data-col` = place so they line up.

## Review Focus
1. `345 ÷ 5` (first digit smaller than the divisor): typing `6`, `9` is accepted as 69 and leaves the box over the 3 empty. (Task 3)
2. `306 ÷ 3 = 102`: an inner zero is typed as a digit and accepted. (Task 3)
3. `0` then `2` in a stacked answer is `2`, not `02`; a typed answer never has a leading zero. (Task 3)
4. A wrong or junk entry in the small boxes never makes a right answer wrong, and Check from a focused small box returns to the answer. (Task 4)
5. Facts that look big (`42 ÷ 6`, `90 ÷ 9`, `10 × 7`, `100 ÷ 10`, `0 ÷ 4`) stay horizontal; `72 ÷ 3`, `345 ÷ 5`, `3 × 24` stack. (Task 1)

---

### Task 1: The stacking rule

**Files:**
- Create: `src/core/stacked.ts`
- Test: `src/core/stacked.test.ts`

**Interfaces:**
- Produces: `isStacked(p: Problem): boolean`.

- [ ] **Step 1: Write the failing test** in `src/core/stacked.test.ts` (vitest globals as in the other core tests). Assertions on `isStacked`:
  - true: `{op:'×', a:24, b:3}`, `{op:'×', a:3, b:24}`, `{op:'×', a:214, b:5}`, `{op:'÷', a:72, b:3}`, `{op:'÷', a:345, b:5}`, `{op:'÷', a:306, b:3}` (each with `level: 7` or `8`).
  - false: `{op:'×', a:7, b:6}`, `{op:'×', a:10, b:7}`, `{op:'×', a:100, b:5}`, `{op:'×', a:0, b:9}`, `{op:'÷', a:42, b:6}`, `{op:'÷', a:90, b:9}` (quotient 10), `{op:'÷', a:100, b:10}`, `{op:'÷', a:0, b:4}`, `{op:'+', a:24, b:3}`, `{op:'-', a:24, b:3}`.
  - A division stacks exactly when the multiplication quotient × divisor does: a loop over every level-7 and level-8 problem from `generate` in `src/core/operations/division.ts` and `multiplication.ts` (use `makeRng` from `./rng` over 200 seeds): all stack. A loop over levels 1-6 and 9 of both: none stack.
- [ ] **Step 2: Run** `npx vitest run src/core/stacked.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement `isStacked(p: Problem): boolean` in `src/core/stacked.ts`.** Factors are `[a, b]` for `×` and `[a / b, b]` for `÷` (division here is always exact); other ops return false. A factor counts when `digitsOf(f).length >= 2` and `f` is not 10 or 100 (`digitsOf` is in `./arith`); stacked iff any factor counts. Doc comment states the rule and that it mirrors the spec.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `stacked: the rule for which multiplication and division stack`.

### Task 2: Stacked multiplication in the column view

**Files:**
- Modify: `src/ui/problemView.ts` (`hasScratchBox`, `renderColumnProblem`), `src/ui/app.ts` (the `renderFn` choice, about line 494)
- Modify: `src/ui/problemView.test.ts` (the test that says no scratch boxes for `×`), `src/ui/horizontalProblemView.test.ts` only if a case there becomes stacked
- Test: `src/ui/problemView.test.ts`

**Interfaces:**
- Consumes: `isStacked` (Task 1), `maxAnswerLength` from `../core/levels`.
- Produces: `scratchColumns(p)` returns `[1, ..., n-1]` (n = digits of the larger operand) for a stacked `×`; `renderColumnProblem` accepts a stacked `×` and draws exactly `max(digits of a, maxAnswerLength(p))` answer cells.

- [ ] **Step 1: Write the failing tests** in `problemView.test.ts`: (a) `scratchColumns({op:'×', a:24, b:3, level:7})` is `[1]` and for `{op:'×', a:214, b:5, level:8}` is `[1, 2]`; for a fact `{op:'×', a:7, b:6, level:6}` it is `[]`. Replace the old assertion `scratchColumns(p('×'))` equal `[]` accordingly. (b) rendering `{op:'×', a:214, b:5, level:8}` with an empty entry gives 4 answer cells (`[data-role="answer"] [data-col]`), `data-role` top text `214`, bottom `5`, op `×`, and 2 `[data-scratch]` boxes; level 7 `24 × 3` gives 3 answer cells. (c) typing `642` for `214 × 3` shows `6`,`4`,`2` in columns 2,1,0 and the 4th (column 3) cell empty.
- [ ] **Step 2: Run** `npx vitest run src/ui/problemView.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `hasScratchBox`, `×` returns `isStacked(p) && c >= 1`. In `renderColumnProblem`, for `p.op === '×'` set `cols = Math.max(aDigits.length, maxAnswerLength(p))` (all other ops keep the current formula). In `app.ts` `renderFn`, pick `renderHorizontalProblem` for `×` and `÷` only when `!isStacked(problem)`; stacked `×` goes to `renderColumnProblem` (stacked `÷` is Task 3). Remove the comment in `hasScratchBox` that says multiplication has no scratch boxes.
- [ ] **Step 4: Run** `npx vitest run src/ui`. Expected: PASS (fix any test that assumed level 7-8 multiplication is horizontal, such as in `app.test.ts`).
- [ ] **Step 5: Commit** `stacked: multiplication levels 7-8 in the column view with carry boxes`.

### Task 3: Stacked division view (short division)

**Files:**
- Create: `src/ui/stackedDivisionView.ts`, `src/ui/stackedDivisionView.test.ts`
- Modify: `src/ui/problemView.ts` (`hasScratchBox` for `÷`), `src/ui/app.ts` (route stacked `÷`), `src/styles.css` (reuse `.row`, `.cell`, `.scratch-row`, `.scratch`, `.answer-row`, `.ghost-row`; add only what the bracket needs)

**Interfaces:**
- Consumes: `isStacked`, `ProblemViewModel`, `digitsOf`, `el`.
- Produces: `renderStackedDivision(container: HTMLElement, vm: ProblemViewModel): void`. DOM, top to bottom: the answer wrap (ghost row + answer row, `data-role="answer"`, one `.cell[data-col=c]` per dividend digit, `c` = place from the right), the scratch row (small `[data-scratch=c]` boxes for columns `0 .. n-2`, none over the first digit), then the dividend row with the divisor on the left and a bracket. Keep `data-role="top"` (dividend digits), `"bottom"` (divisor), `"op"` (text `÷`, visually hidden or drawn as the bracket; the layout scripts read its text). `scratchColumns` for a stacked `÷` is `[0 .. n-2]`.

- [ ] **Step 1: Write the failing tests** in `stackedDivisionView.test.ts` (jsdom header as in `horizontalProblemView.test.ts`): for `{op:'÷', a:516, b:3, level:8}`: 3 answer cells with `data-col` 2,1,0 left to right; scratch boxes `data-scratch` 1 and 0 only; top text `516`; bottom `3`; op text `÷`. With `entry.answer = '172'` the cells read 1,7,2; for `{op:'÷', a:345, b:5, level:8}` and answer `'69'` the cells read '', 6, 9 (the 3-digit box over the 3 is empty). For `{op:'÷', a:72, b:3, level:7}` there are 2 answer cells and scratch box `0` only. Ghosts `{2: 1}` show a `.ghost` with text 1 in `data-ghost="2"`. A focused scratch (`entry.focus = {kind:'scratch', column:1}`) gives that box the `focused` class, and `entry.scratch = {1: '2'}` shows `2` in it. The answer row cell count equals `maxAnswerLength(p)` for levels 7 and 8.
- [ ] **Step 2: Run** `npx vitest run src/ui/stackedDivisionView.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement `renderStackedDivision` in `src/ui/stackedDivisionView.ts`**, built like `renderColumnProblem` (same `row` helper pattern, same `cell`/`data-col`/`highlight`/ghost/faded/correct/focused classes) with the row order above and `--cols` set so the divisor cell and bracket fit left of the digits. Set `hasScratchBox` for `÷` to `isStacked(p) && c < digitsOf(p.a).length - 1`. Route stacked `÷` to it in `app.ts`. CSS: the bracket is a left border and top border on the dividend cells (a `.dividend` wrapper), sized in the `--cell` unit like the rest; no new fonts or colours.
- [ ] **Step 4: Run** `npx vitest run src/ui src/core`. Expected: PASS.
- [ ] **Step 5: Commit** `stacked: short division view for division levels 7-8`.

### Task 4: Entry through the whole app

**Files:**
- Modify: `src/ui/app.test.ts` (the existing app tests drive keys and taps with test helpers in `src/ui/testUtil.ts`; follow them)
- Test: `src/ui/app.test.ts`

**Interfaces:**
- Consumes: Tasks 1-3 as wired in `app.ts`. Produces: nothing new.

- [ ] **Step 1: Write the tests** (they should pass once Tasks 2-3 are in, so write them against the real app and run once to see them pass; if one fails, fix the code, not the test): with a stacked `345 ÷ 5` problem on screen, keys `6`,`9`, Check scores a correct answer and the box over the 3 stays empty; `306 ÷ 3` with `1`,`0`,`2` is correct; `0` then `2` shows `2` in the ones box; for `516 ÷ 3`, tapping the small box over the 1 focuses it (`.focused`), typing `2` fills it, the pad's Check returns focus to the answer without submitting, then `1`,`7`,`2` + Check is correct and the junk in the small box did not matter; a wrong small-box value with the right answer is still correct; a stacked `214 × 3` with carries typed wrongly and `642` is correct; `42 ÷ 6` and `10 × 7` render the horizontal layout (no `[data-scratch]`).
- [ ] **Step 2: Run** `npx vitest run src/ui/app.test.ts`. Expected: PASS (or fix the code until it does).
- [ ] **Step 3: Run the whole suite and the build:** `npm test` then `npm run build`. Expected: all pass, tsc clean.
- [ ] **Step 4: Commit** `stacked: entry tests through the app`.

### Task 5: Layout check and notes

**Files:**
- Modify: `.context/playwright/shots.mjs` (a `STACKED_ONLY=1` flow, modelled on the `STRATEGY_ONLY` flow; every other `*_ONLY` skips it and it skips them), `.context/running.md` (a new numbered item), `.context/wip.md`, `.context/decisions.md`, the spec's Status line

- [ ] **Step 1: Add the flow.** Views `ipad102-p`, `ipad102-p-tab`, `ipad102-l-tab`, `ip15` (a `VIEWS` override limits it). A fixture progress with multiplication and division at level 7, then 8 (see how the strategy and numbers flows build theirs). For each view, level and op (×, ÷), over several seeds, and also with hints 1 to 3 open (the pictures show beside or below the problem): assert the problem is stacked (`[data-scratch]` present), all answer cells and scratch boxes are inside the screen and not covered by Robo, the hint bubble or the picture, the answer cells are at least 38px (the existing floor), nothing overflows horizontally, and typing the answer through the pad scores it. Save screenshots in the usual `out/` folder.
- [ ] **Step 2: Run** `STACKED_ONLY=1 node .context/playwright/shots.mjs` (see running.md for the Playwright install, which is lost on restart). Expected: all views pass. Known accepted failures (se-tab and 320px phones, `cell < 38`) are not in this flow's views. Fix any layout problem in the CSS and rerun.
- [ ] **Step 3: Notes.** Add the running.md item (what the flow checks, the command); set the spec Status to BUILT with the branch name; update the "RESUME HERE" entry in `wip.md` (owed: her iPad check of stacked × and ÷: boxes readable and tappable, small boxes easy to tap, digits shifting while typing not confusing, 345 ÷ 5 with the empty first box) and `decisions.md`.
- [ ] **Step 4: Commit** `stacked: layout check and notes`.

---
Self-review done against the spec: rule (Task 1), multiplication layout and carries (Task 2), division layout, remainder boxes, leading-zero behaviour and fixed box count (Task 3), entry/scoring/focus (Task 4), layout and iPad check (Task 5); hints untouched (no task, by design); non-goals respected (no level, target, progress or hint changes).
