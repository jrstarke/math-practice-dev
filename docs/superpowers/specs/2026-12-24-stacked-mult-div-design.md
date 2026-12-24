# Stacked multiplication and division (carry boxes, short division)

Status: BUILT on feat/stacked-mult-div (2026-12-24), awaiting merge. Plan: docs/superpowers/plans/2026-12-24-stacked-mult-div.md. Research: `docs/research/2026-12-24-stacked-division-and-multiplication.md`. Decisions: `.context/decisions.md` (2026-12-24, three entries).

## Intent
Addition and subtraction are stacked columns with small optional boxes for carry and borrow marks. Multiplication and division with 2- and 3-digit numbers are still one horizontal line with one answer row and nowhere to put a mark (`214 × 3 = ▢▢▢▢`, `516 ÷ 3 = ▢▢▢`). The user: that feels odd, "especially with 3-digit operands". Stack them the same way, nothing fancier. The user rejected a fuller design (a row of working per place); step-by-step working, if any, belongs in hints.

BC asks for no particular written method (Grade 4: 2-3 digit by 1 digit with flexible strategies; Grade 5 adds remainders). Stacking is our format choice. The research supports one thing: the common long-division errors are lost digit position and missing zero placeholders, and boxes that sit over the matching digit address both. That is a design inference, not a tested result.

## What she sees
Multiplication (`214 × 3`, like addition):
```
   [ ][ ]          small dashed boxes: carries (optional, never scored)
    2  1  4
 ×        3
 ---------
 [ ][ ][ ][ ]      big answer boxes, digits fill from the right
```
Division (`516 ÷ 3`, short division):
```
   [ ][ ][ ]       big answer boxes, one above each digit of the dividend
      [ ][ ]       small dashed boxes: the remainder carried to the next digit (optional)
 3 )  5  1  6
```
Her working (the user's own walk-through): 5 ÷ 3 = 1 remainder 2, so 1 goes in the first answer box and 2 in the small box beside the next digit. That makes 21; 21 ÷ 3 = 7, write 7. Then 6 ÷ 3 = 2, write 2. The boxes read 172.

- Only the final answer is scored. The small boxes are optional and never checked (as for addition).
- The pad, Check, Hint and Pass work as today. Tapping a small box focuses it (as for addition scratch boxes); Check/submit returns to the answer.

## Which problems stack
A problem stacks when the multiplication it is (or undoes) would stack. For `a × b`, or for `n ÷ d = q` read as `q × d`:
- It stacks when either factor has 2 or more digits, unless that factor is 10 or 100 (any number times 10 or 100 is a basic fact, and so is the division that undoes it).
- Otherwise it stays on one line: the table facts, x10 / x100, and any division that undoes a fact (`42 ÷ 6`, `90 ÷ 9 = 10`).

By today's ladders: multiplication levels 7-8 and division levels 7-8 stack (2-3 digit by 2-5); levels 1-6 and 9 do not. Write the rule as a function of the numbers (`isStacked(problem)`), not of the level number, so a future level follows the same rule. Money, shapes, blocks and number-sense problems are untouched.

## Entry details
**Multiplication.** Same as addition. The answer boxes number `maxAnswerLength(p)` (fixed per level: 3 at level 7, 4 at level 8), not the product's own digit count, so the box count never hints at the answer (the existing rule). Carry boxes sit over columns 1 and up of the top number, as for `+`. The multi-digit factor is always on top (it is `a` at levels 7-8).

**Division.** One answer box above each digit of the dividend, except that a first digit too small to divide gets no usable box (see "No leading zero").
- **The answer boxes behave as they do everywhere else (user decision 2026-12-24: no greying, no special leading-zero handling).** Digits fill from the right and the existing `pressKey` is unchanged. Box c sits over the dividend digit of place c, so the quotient digit of that place lands over it: `516 ÷ 3` ends as 1, 7, 2 over 5, 1, 6, and `345 ÷ 5` ends as 6, 9 over the 4 and the 5, with the box over the 3 left empty (the leading zero is simply not written). Hint ghosts are numbered by place from the right, so they line up unchanged.
- **A zero typed first is replaced by the next key** (the existing "a lone 0 is replaced" rule): 0 then 2 gives 2, not 02. A leading zero can never be entered, so it never has to be accepted or rejected. A zero inside the answer is a real digit and is typed (`306 ÷ 3 = 102`).
- **Known cost:** because the digits fill from the right, the first digit she types sits over the last box and moves left as she types more (typing 1, 7, 2 shows 1, then 17, then 172). Only the finished answer is aligned with the dividend. Filling left to right would keep each digit over its own place while typing, but it needs a special entry mode and a decision about where to start for `345 ÷ 5`; not done unless she finds the shifting confusing.
- The box count is the digits of the dividend, which is the fixed `maxAnswerLength` (2 at level 7, 3 at level 8), so the count still never hints at the answer.
- Carry (remainder) boxes sit over every dividend digit except the first. A remainder is a single digit (divisors are 2-5), so the existing 2-character scratch limit is enough.

## Hints
The existing hints and pictures (break the number into hundreds, tens and ones; groups of blocks) stay as they are. Their ghost digits are numbered by place from the right, so they land in the stacked boxes with no change. Pass shows the answer in the answer boxes as before. Hints do not fill the small carry boxes in this version: the hints teach decomposition (the BC strategy), which is a different path from carry marks, and mixing the two inside one hint would confuse. Filling carry boxes from a hint is a possible follow-up if she wants it.

## Non-goals
- No boxes for partial products or a row of working per place.
- No long division (2-digit divisors), no remainders in the answer (not in the levels yet).
- No change to the levels, generation, targets, scoring, progress or save format. `targetMs` stays (division 7: 20 s, 8: 30 s; multiplication unchanged), since the small boxes are optional.
- The small boxes are not scored and do not affect Hint counts.

## Constraints from the code (true today; builder must verify)
- `ui/app.ts` picks `renderHorizontalProblem` for `×` and `÷`, `renderColumnProblem` otherwise. `ui/problemView.ts` `hasScratchBox` returns false for `×` and `÷`, with a comment saying so.
- `renderColumnProblem` sizes the answer row from the operands and the typed length (`max(a+1, b+1, answer.length)`); the horizontal view uses `maxAnswerLength`. Stacked multiplication should use the fixed `maxAnswerLength`.
- `core/entry.ts` `pressKey` fills right-aligned (the view reads `typed[typed.length - 1 - c]`) and replaces a lone `0`. Division needs no new entry rule: the right-aligned fill and the lone-0 rule already give the behaviour above.
- Answer lengths: `multiplication.maxAnswerLen` 3 (level 7), 4 (level 8); `division.maxAnswerLen` 2 (level 7), 3 (level 8). Both are fixed per level on purpose.
- Vertical space: a stacked problem has a scratch row plus a second operand row. The addition column already fits the four layout views, but level 7-8 hints also draw a picture beside or below it. The layout check (`shots.mjs`, running.md) must cover stacked × and ÷ with the pictures on all four views.

## Left to the builder
How the carry-box focus works in the division order, the CSS (reuse the scratch-row styles), the stacked-division bracket drawing, and `isStacked` placement (core, next to the level rules).

## My calls (correct them if wrong)
1. No leading zero and no greyed box (decided): the answer boxes are the usual right-filled ones, over the dividend digits.
2. Hints unchanged and not filling the carry boxes.
3. Leave `targetMs` unchanged.
4. The multi-digit factor on top; the single digit below.

## Tests the plan must have
- `isStacked`: every level's problems (stack at mult/div 7-8, not at 1-6 and 9), `42 ÷ 6` no, `72 ÷ 3` yes, `90 ÷ 9`, `10 × 7`, `100 ÷ 10`, `0 ÷ 4` no.
- Division entry: unchanged right-aligned fill; `345 ÷ 5` typing 6, 9 leaves the first box empty; a first 0 followed by 2 gives 2; `306 ÷ 3` accepts an internal 0; a wrong answer fades as before.
- Carry boxes: present for stacked × (columns 1 and up) and stacked ÷ (all but the first digit); focus, type, return to the answer; never scored; not present on facts.
- View: box counts are `maxAnswerLength`; ghosts land over the right digits for × and for ÷ (including when the first dividend digit is smaller than the divisor); Pass reveals the answer in the boxes.
- Layout check: stacked × and ÷ at levels 7 and 8 with the hint pictures on the four views.
