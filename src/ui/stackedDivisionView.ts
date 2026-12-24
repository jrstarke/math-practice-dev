import { digitsOf } from '../core/arith';
import { scratchColumns, type ProblemViewModel } from './problemView';
import { el } from './dom';

/**
 * Short division, stacked: a row of answer boxes over the dividend's digits, a row of small boxes for the remainder carried
 * to the next digit (none over the first digit), then `divisor ) dividend`. Box c sits over the dividend digit of place c, so
 * the answer digit of that place lands over it and the ghost digits (numbered by place from the right) line up as they do in
 * the column view. Digits fill from the right like every other answer, so 345 ÷ 5 = 69 leaves the box over the 3 empty.
 * `data-role` top / bottom / op are kept (the dividend, the divisor, and a hidden ÷) because tests and layout scripts read them.
 */
export function renderStackedDivision(container: HTMLElement, vm: ProblemViewModel): void {
  const { problem: p, entry, ghosts, highlight, phase } = vm;
  const dividend = digitsOf(p.a);
  const n = dividend.length;
  const boxes = new Set(scratchColumns(p));

  // `lead`: a blank cell the width of the divisor, so the digit cells line up with the dividend's.
  const row = (attrs: Record<string, string>, cell: (c: number) => HTMLElement, lead = true) => {
    const r = el('div', { ...attrs, class: `row ${attrs.class ?? ''}`.trim(), style: `--cols: ${n + (lead ? 1 : 0)}` });
    if (lead) r.append(el('span', { class: 'cell op' }));
    for (let c = n - 1; c >= 0; c--) {
      const node = cell(c);
      node.classList.add('cell');
      node.dataset.col = String(c);
      if (highlight === c) node.classList.add('highlight');
      r.append(node);
    }
    return r;
  };

  const ghostRow = row({ 'data-role': 'ghosts', class: 'ghost-row' },
    c => (c in ghosts ? el('span', { class: 'ghost', 'data-ghost': c }, String(ghosts[c])) : el('span')));

  const typed = entry.answer;
  const answerClasses = ['answer-row'];
  if (entry.faded) answerClasses.push('faded');
  if (phase === 'correct') answerClasses.push('correct');
  if (entry.focus.kind === 'answer' && phase === 'answering') answerClasses.push('focused');
  const answer = row({ 'data-role': 'answer', class: answerClasses.join(' ') },
    c => el('span', {}, c < typed.length ? typed[typed.length - 1 - c] : ''));

  const scratchRow = row({ class: 'scratch-row' }, c => {
    if (!boxes.has(c)) return el('span');
    const focused = entry.focus.kind === 'scratch' && entry.focus.column === c;
    return el('span', { class: `scratch${focused ? ' focused' : ''}`, 'data-scratch': c }, entry.scratch[c] ?? '');
  });

  const dividendRow = row({ 'data-role': 'top', class: 'dividend' }, c => el('span', {}, String(dividend[c])), false);
  const line = el('div', { class: 'div-line' },
    el('span', { 'data-role': 'bottom', class: 'divisor' }, String(p.b)),
    el('span', { 'data-role': 'op', class: 'div-op-hidden' }, p.op),
    dividendRow);

  container.replaceChildren(
    el('div', { class: 'problem stacked-division', style: `--cols: ${n + 1}` },
      el('div', { class: 'answer-wrap' }, ghostRow, answer), scratchRow, line),
  );
}
