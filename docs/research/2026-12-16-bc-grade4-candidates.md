# BC Grade 4: what we might add (2026-12-16)

Source: https://curriculum.gov.bc.ca/curriculum/mathematics/4/core (fetched 2026-12-16).
WebFetch's summary looked jumbled because of how the page is built (see "Why the text looked jumbled"
below), not because content is missing. The raw HTML was then read with curl: the elaborations ARE in
the page, and they confirm the items below. Unknown-position equations: "___ + 4 = 15, 15 – □ = 11",
"start unknown (n + 15 = 20), change unknown (12 + n = 20), result unknown (6 + 13 = __)", for all
operations.

## Why the text looked jumbled
- The page is a Drupal "view": every Big Idea, Content item and Competency is its own `views-row`.
  Empty `<h2>` headings and duplicate French headings (`<h2 lang="fr">`) sit between them.
- The two "Students are expected to know / to be able to do the following:" stems are printed once, in a
  separate empty block above Big Ideas, not inside Content or Competency. A converter shows them as
  headers with nothing under them.
- The Content titles (e.g. "number concepts") are popover links, and the detail is in a hidden
  `div.elaboration` after each one. In page order, title, elaboration and the trailing phrase
  ("to 10 000") run together, so a sentence can read out of order.
- The first summary came from a small model run over that text, which is why it also dropped detail
  (number talks, First Peoples examples, estimating).
- Whole-grade PDFs with elaborations exist: `/sites/curriculum.gov.bc.ca/files/curriculum/mathematics/en_mathematics_k-9_elab.pdf`.

The child is in Grade 2. Her levels as of 2026-12-07: add 6, sub 5, mult 4, div 5. Grade 4 is two grades
ahead, so this is a menu for later, not a to-do list.

## What Grade 4 asks for, and where the app stands

| Grade 4 content | Already in the app? |
|---|---|
| Numbers to 10 000: compare, order, estimate; place value with 1000s/100s/10s/1s | Place value reaches 3 digits only (`numbers.place`, stage 3). No comparing, ordering or estimating. |
| Add/sub to 10 000 (decompose, compensate, regroup) | Add/sub stops at 3 digits (levels 7-9). Columns only, no compensating. |
| × and ÷ of 2- or 3-digit by 1-digit | Levels 7-8 are 2/3-digit × 2-5 only. 2-digit × 6-9 was dropped on 2026-10-25. Division mirrors multiplication, no remainders. |
| Facts to 20; × and ÷ facts to 100 (recall 2s, 5s, 10s by end of Grade 4) | Covered: add/sub levels 1-2, multiplication level 9 (6-9 facts). |
| One-step equations, ALL operations, unknown at start, change or result | Blank shapes cover add/sub only. We ruled out × and ÷ blanks because they were "not taught until Grade 4/5". Grade 4 is where they are taught. |
| Increasing/decreasing patterns, pattern rules, tables | Skip-counting only. "What is the rule?" was a stated non-goal of the number-sense build. |
| Decimals to hundredths; add/sub decimals; fractions with common denominators; benchmarks (0, half, whole) | Nothing. |
| Money: decimal notation, making change to $100 | Nothing. Coins (Grades 2-3) is still unbuilt and comes first. |
| Time: analog and digital, 12/24 h, a.m./p.m., five-minute steps, "half past", "quarter to" | Nothing. |
| Polygons, perimeter, line symmetry | Nothing. |
| Bar graphs and pictographs; probability experiments | Nothing. |

## Candidates, best fit first

Fit means: typed or tapped answers, and the "own ladder, progress version bump" pattern from shapes,
blocks and number sense.

1. **Blanks in × and ÷** (`3 × [ ] = 12`, `[ ] ÷ 4 = 5`, `20 ÷ [ ] = 4`).
   Directly Grade 4 ("all operations, unknown at start, change or result"). Reuses the shapes machinery
   (blank view, 3-stage ladder per op, hints that stop short). Likely the smallest build (not yet
   checked against the code, which is only on the main checkout's other branches).
2. **Place value to 10 000, plus comparing and ordering.**
   Add a stage 4 to `numbers.place` (the 4 in 4 305 is worth 4 000). Ordering and comparing need a
   tap-to-choose input (`<`, `>`, or sort three numbers). We already have tap choices from D.
3. **Patterns and rules** (increasing/decreasing, "what is the rule?", tables).
   The natural next ladder after skip-counting: a rule like "add 3" or "double", then find the next
   term or the rule. Typed or tapped. Number-sense spec named it a later stage.
4. **Add/sub to 10 000 and 2-3 digit × 1-digit with 6-9.**
   Depth, not breadth. Existing column engine extends (4-digit levels, carry across thousands). Build only
   when she runs out of levels (she is at add 6, sub 5).
5. **Money and making change** (needs coins first).
   Coins to 100¢ (Grade 2) and $100 (Grade 3) are prerequisites and still pending. Grade 4 adds decimal
   notation and change from $100. Typed answers with a decimal point need a new pad key.
6. **Time.** Grade 4 is the first grade that expects telling time to five minutes and the nearest
   minute. Needs a clock drawing (SVG, like the blocks) and a tap or typed answer. Good picture fit, a new
   view.
7. **Decimals and fractions.** Decimals to hundredths, add/sub decimals, compare fractions with common
   denominators. Biggest build: new number representation, a decimal key, and a new picture. Last.

## Poor fit, leave

Polygons, perimeter, symmetry, data displays and probability: mostly hands-on or drawing. Perimeter of a
grid shape could be typed, but the picture work is large for little arithmetic practice.

## Open questions for the user

- Which matters more now: more depth in arithmetic, or breadth for the Grade 2 and 3 items still unbuilt (coins, even/odd)?
  Grade 4 items 5 and 6 depend on coins.
- Does she want `×`/`÷` blanks before she has finished the multiplication ladder (she is at mult 4 of 9)?
  The shape ladders are capped by her arithmetic level, so the cap would hold her back safely.

## Caveats

- The Content section and its elaborations were read from the raw HTML; the Competency section was only
  read through the first summary.
- Nothing here was checked against her real levels after 2026-12-07.
- Division with remainders is not in the Grade 4 text we got. The earlier note placing it in Grade 5 is
  still unconfirmed.
