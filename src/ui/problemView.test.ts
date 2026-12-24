// @vitest-environment jsdom
import { initialEntry } from '../core/entry';
import type { Problem } from '../core/types';
import { renderColumnProblem, scratchColumns } from './problemView';

const p = (op: Problem['op']): Problem => ({ op, a: 24, b: 3, level: 7 });

test('scratch boxes: carries for +, borrows for −, carries for a stacked ×, none for a fact', () => {
  expect(scratchColumns(p('+'))).toEqual([1]);
  expect(scratchColumns(p('-'))).toEqual([0, 1]);
  expect(scratchColumns(p('×'))).toEqual([1]);
  expect(scratchColumns({ op: '×', a: 214, b: 5, level: 8 })).toEqual([1, 2]);
  expect(scratchColumns({ op: '×', a: 7, b: 6, level: 6 })).toEqual([]);
});

test.each([['+', '+'], ['-', '−'], ['×', '×']] as const)('op %s is written as %s', (op, symbol) => {
  const host = document.createElement('div');
  renderColumnProblem(host, { problem: p(op), entry: initialEntry(), ghosts: {}, highlight: null, phase: 'answering' });
  expect(host.querySelector('[data-role="op"]')!.textContent).toBe(symbol);
});

test('a stacked multiplication draws maxAnswerLength answer cells and its carry boxes', () => {
  const host = document.createElement('div');
  const render = (problem: Problem, answer = '') => renderColumnProblem(host, { problem, entry: { ...initialEntry(), answer }, ghosts: {}, highlight: null, phase: 'answering' });
  render({ op: '×', a: 214, b: 5, level: 8 });
  expect(host.querySelectorAll('[data-role="answer"] [data-col]').length).toBe(4);
  expect(host.querySelectorAll('[data-scratch]').length).toBe(2);
  expect(host.querySelector('[data-role="top"]')!.textContent).toBe('214');
  expect(host.querySelector('[data-role="bottom"]')!.textContent).toBe('×5'); // the bottom row holds the operator cell too, as for +
  expect(host.querySelector('[data-role="op"]')!.textContent).toBe('×');
  render({ op: '×', a: 24, b: 3, level: 7 });
  expect(host.querySelectorAll('[data-role="answer"] [data-col]').length).toBe(3);
  render({ op: '×', a: 214, b: 3, level: 8 }, '642');
  const cells = [...host.querySelectorAll('[data-role="answer"] [data-col]')].map(c => c.textContent);
  expect(cells).toEqual(['', '6', '4', '2']);
});
