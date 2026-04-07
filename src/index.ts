/**
 * @packageDocumentation
 * @module @ts-utility/core
 * Curated TypeScript utilities for cloning, scheduling, collections, strings, and resilient async work.
 */

export type {
  DeepCloneable,
  GroupKey,
  RetryOptions,
  SlugifyOptions,
} from './types/index.js';

import type { GroupKey, RetryOptions, SlugifyOptions } from './types/index.js';

/**
 * Returns true if `value` is a plain object (plain `{}` or from `Object.create(null)`).
 */
export function isPlainObject(value: unknown): value is Record<PropertyKey, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

/**
 * Creates a deep clone of supported values. Cycles are not preserved (JSON-like graphs).
 *
 * @param value - Value to clone (objects, arrays, Date, Map, Set, primitives).
 * @returns A deep clone of `value`.
 */
export function deepClone<T>(value: T): T {
  return cloneValue(value, new WeakMap<object, unknown>()) as T;
}

function cloneValue(value: unknown, seen: WeakMap<object, unknown>): unknown {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof Map) {
    const next = new Map<unknown, unknown>();
    seen.set(value, next);
    for (const [k, v] of value) {
      next.set(cloneValue(k, seen), cloneValue(v, seen));
    }
    return next;
  }
  if (value instanceof Set) {
    const next = new Set<unknown>();
    seen.set(value, next);
    for (const v of value) next.add(cloneValue(v, seen));
    return next;
  }
  if (Array.isArray(value)) {
    const cached = seen.get(value);
    if (cached !== undefined) return cached;
    const arr: unknown[] = [];
    seen.set(value, arr);
    for (let i = 0; i < value.length; i++) arr[i] = cloneValue(value[i], seen);
    return arr;
  }
  if (isPlainObject(value)) {
    const cached = seen.get(value);
    if (cached !== undefined) return cached;
    const out: Record<string, unknown> = {};
    seen.set(value, out);
    for (const k of Object.keys(value)) {
      out[k] = cloneValue((value as Record<string, unknown>)[k], seen);
    }
    return out;
  }
  return value;
}

/**
 * Returns a debounced function that invokes `fn` after `waitMs` of quiet time.
 * Leading calls are not coalesced; only the last arguments win after the wait window.
 *
 * @param fn - Function to debounce.
 * @param waitMs - Milliseconds to wait after the last call.
 */
export function debounce<T extends (...args: never[]) => unknown>(
  fn: T,
  waitMs: number,
): T & { cancel(): void } {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wrapped = ((...args: Parameters<T>) => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      fn(...args);
    }, waitMs);
  }) as T & { cancel(): void };
  wrapped.cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
  return wrapped;
}

/**
 * Groups `items` by a key returned from `keyFn`. Empty input yields `{}`.
 *
 * @param items - Array to group.
 * @param keyFn - Produces a grouping key for each element.
 */
export function groupBy<T, K extends GroupKey>(
  items: readonly T[],
  keyFn: (item: T) => K,
): Record<K, T[]> {
  const out = {} as Record<K, T[]>;
  for (const item of items) {
    const key = keyFn(item);
    if (!out[key]) (out as Record<PropertyKey, T[]>)[key] = [];
    (out as Record<PropertyKey, T[]>)[key]!.push(item);
  }
  return out;
}

/**
 * Converts arbitrary text into a URL-friendly slug.
 *
 * @param input - Raw string.
 * @param options - Separator and locale handling.
 */
export function slugify(input: string, options?: SlugifyOptions): string {
  const sep = options?.separator ?? '-';
  const lower = options?.lowerCase !== false;
  const collapsed = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, sep)
    .replace(new RegExp(`^${escapeRegExp(sep)}+|${escapeRegExp(sep)}+$`, 'g'), '')
    .replace(new RegExp(`${escapeRegExp(sep)}+`, 'g'), sep);
  return lower ? collapsed.toLowerCase() : collapsed;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Retries `fn` until it resolves or retries are exhausted. Uses exponential backoff with optional jitter.
 *
 * @param fn - Async factory (called on each attempt).
 * @param options - Retries, delays, and jitter.
 */
export async function retry<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T> {
  const retries = options?.retries ?? 3;
  const minDelayMs = options?.minDelayMs ?? 100;
  const maxDelayMs = options?.maxDelayMs ?? 30_000;
  const factor = options?.factor ?? 2;
  const jitter = options?.jitter ?? true;
  let delay = minDelayMs;
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= retries) throw err;
      const wait = jitter ? delay * (0.5 + Math.random()) : delay;
      await sleep(Math.min(wait, maxDelayMs));
      delay = Math.min(delay * factor, maxDelayMs);
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Shallow clone of `obj` without the listed keys.
 *
 * @param obj - Source object.
 * @param keys - Keys to omit.
 */
export function omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> {
  const set = new Set<PropertyKey>([...keys] as PropertyKey[]);
  const out = {} as Omit<T, K>;
  for (const key of Object.keys(obj) as (keyof T)[]) {
    if (!set.has(key as PropertyKey)) {
      (out as Record<PropertyKey, unknown>)[key as PropertyKey] = obj[key];
    }
  }
  return out;
}
