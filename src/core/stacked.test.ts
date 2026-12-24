import { generate as divide } from './operations/division';
import { generate as multiply } from './operations/multiplication';
import { mulberry32 } from './rng';
import { isStacked } from './stacked';
import type { Problem } from './types';

const m = (a: number, b: number, level = 7): Problem => ({ op: '×', a, b, level });
const d = (a: number, b: number, level = 7): Problem => ({ op: '÷', a, b, level });

test('stacks when a factor has two or more digits', () => {
  for (const p of [m(24, 3), m(3, 24), m(214, 5, 8), d(72, 3), d(345, 5, 8), d(306, 3, 8)]) expect(isStacked(p)).toBe(true);
});

test('facts, x10 / x100 and the divisions that undo them stay on one line', () => {
  for (const p of [m(7, 6, 6), m(10, 7, 6), m(100, 5), m(0, 9, 6), d(42, 6, 6), d(90, 9, 6), d(100, 10), d(0, 4, 6)]) expect(isStacked(p)).toBe(false);
});

test('addition and subtraction never use the stacked rule', () => {
  expect(isStacked({ op: '+', a: 24, b: 3, level: 3 })).toBe(false);
  expect(isStacked({ op: '-', a: 24, b: 3, level: 3 })).toBe(false);
});

test('multiplication and division levels 7-8 all stack; levels 1-6 and 9 never do', () => {
  for (let seed = 1; seed <= 200; seed++) {
    for (const level of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      for (const gen of [multiply, divide]) {
        expect(isStacked(gen(level, mulberry32(seed)))).toBe(level === 7 || level === 8);
      }
    }
  }
});

test('a division that is not a whole-number fact never stacks and never hangs (÷ 0, 105 ÷ 2)', () => {
  expect(isStacked(d(5, 0))).toBe(false);
  expect(isStacked(d(0, 0))).toBe(false);
  expect(isStacked(d(105, 2))).toBe(false);
});
