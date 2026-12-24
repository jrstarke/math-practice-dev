# When to stack multi-digit division and multiplication (2026-12-24)

Prompted by user feedback: side-by-side is fine for basic facts, but 516 ÷ 3 should probably be stacked with spaces for the quotient digits above. Our current design: horizontal, final answer only, long division a stated non-goal (docs/superpowers/specs/2026-11-01-division-design.md). Her levels (2026-12-24): mult 5, div 6; div level 7 = 2-digit ÷ 2-5, level 8 = 3-digit ÷ 2-5.

## Confirmed from primary sources (fetched pages)
- BC Grade 4 content: multiplication and division "of two- or three-digit numbers by one-digit numbers", with flexible strategies (decomposing, distributive principle). No remainders, algorithm or "standard method" on the page. https://curriculum.gov.bc.ca/curriculum/mathematics/4/core
- BC Grade 5 content: "to three digits, including division with remainders". No algorithm named. https://curriculum.gov.bc.ca/curriculum/mathematics/5/core
- BC Grade 3: division is sharing/grouping/repeated subtraction; no digit-count line. https://curriculum.gov.bc.ca/curriculum/mathematics/3/core
- So BC never requires a particular written algorithm; it asks for strategies on 2-3 digit by 1 digit from Grade 4. Stacking is a format choice, not a curriculum requirement.

## From search summaries only (unconfirmed, not read in full)
- Common Core: 4th grade quotients/remainders up to 4-digit ÷ 1-digit "using place-value strategies"; standard algorithm for division expected by grade 6 (6.NS.B.2). Partial quotients are widely described as the bridge. (Maine DOE division progression https://www.maine.gov/doe/pl/math/division; Fuson & Beckmann https://www.sesp.northwestern.edu/docs/faculty/fuson-standard-algorithn.pdf)
- Error studies (Indonesian and Thai Grade 4 samples; NFER Year 6): the common long-division errors are lost digit position, a missing placeholder zero in the quotient (e.g. 306 / 3 -> 12), and answers ten times too small. These come from the procedure being run without place-value meaning. (https://so03.tci-thaijo.org/index.php/sduhs/article/download/186385/130975/542794 ; https://www.nfer.ac.uk/assessment-hub/a-closer-focus-common-misconceptions-in-maths/). Wu argues shortcut textbook versions hide place value: https://math.berkeley.edu/~wu/JMETC_2020.pdf

## What the evidence does and does not support
- No study found that says "stack at grade N". Everything on timing is standards documents and practitioner guidance. Sequencing claims (concrete -> partial quotients -> compact algorithm) are practitioner consensus, not a controlled finding.
- What does hold up: stacking is where the place-value errors above happen, so a stacked layout that SHOWS the quotient digit positions (one box per place, above the matching dividend digit) addresses the most common error directly. That is a design inference, not a tested result.

## Decision it led to
See decisions.md 2026-12-24 (stacked layout for multi-digit mult/div: proposal, awaiting the user).
