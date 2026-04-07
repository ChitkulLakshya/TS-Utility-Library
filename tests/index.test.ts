import { describe, expect, it, jest } from '@jest/globals';
import {
  debounce,
  deepClone,
  groupBy,
  omit,
  retry,
  slugify,
} from '../src/index.js';

describe('deepClone', () => {
  it('clones nested objects without aliasing', () => {
    const a = { x: { y: 1 } };
    const b = deepClone(a);
    b.x.y = 2;
    expect(a.x.y).toBe(1);
  });

  it('clones dates and collections', () => {
    const d = new Date('2020-01-01');
    const m = new Map<string, number>([['a', 1]]);
    const cloned = deepClone({ d, m });
    expect(cloned.d.getTime()).toBe(d.getTime());
    cloned.m.set('a', 99);
    expect(m.get('a')).toBe(1);
  });
});

describe('debounce', () => {
  it('defers invocation until after wait', async () => {
    jest.useFakeTimers();
    const fn = jest.fn();
    const d = debounce(fn, 100);
    d();
    d();
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});

describe('groupBy', () => {
  it('groups by key function', () => {
    const g = groupBy(
      [
        { id: 1, t: 'a' },
        { id: 2, t: 'b' },
        { id: 3, t: 'a' },
      ],
      (x) => x.t,
    );
    expect(g.a?.length).toBe(2);
    expect(g.b?.length).toBe(1);
  });
});

describe('slugify', () => {
  it('normalizes whitespace and punctuation', () => {
    expect(slugify('  Hello   World  ')).toBe('hello-world');
  });
});

describe('retry', () => {
  it('resolves after transient failures', async () => {
    let n = 0;
    const result = await retry(
      async () => {
        n += 1;
        if (n < 2) throw new Error('fail');
        return 'ok';
      },
      { retries: 3, minDelayMs: 1, jitter: false },
    );
    expect(result).toBe('ok');
  });
});

describe('omit', () => {
  it('removes keys shallowly', () => {
    expect(omit({ a: 1, b: 2, c: 3 }, ['b'])).toEqual({ a: 1, c: 3 });
  });
});
