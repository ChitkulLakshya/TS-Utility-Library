# @ts-utility/core

<p align="center">
  <strong>Modern, tree-shakeable TypeScript utilities for everyday engineering.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@ts-utility/core"><img src="https://img.shields.io/npm/v/@ts-utility/core.svg?style=flat-square" alt="NPM version" /></a>
  <a href="https://github.com/your-org/ts-utility-library/actions"><img src="https://img.shields.io/github/actions/workflow/status/your-org/ts-utility-library/ci.yml?branch=main&style=flat-square&label=build" alt="Build status" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License" /></a>
  <a href="https://github.com/your-org/ts-utility-library/blob/main/package.json"><img src="https://img.shields.io/node/v/@ts-utility/core?style=flat-square" alt="Node version" /></a>
</p>

---

## Installation

```bash
npm install @ts-utility/core
```

```bash
yarn add @ts-utility/core
```

```bash
pnpm add @ts-utility/core
```

## Quick start

```ts
import {
  deepClone,
  debounce,
  groupBy,
  slugify,
  retry,
} from '@ts-utility/core';

const state = deepClone({ user: { id: 1, tags: ['a'] } });
const slug = slugify('  Hello World!  ');
const byRole = groupBy(
  [
    { name: 'Ada', role: 'admin' },
    { name: 'Bob', role: 'user' },
  ],
  (u) => u.role,
);

const fetchLatest = debounce(() => console.log('tick'), 200);
await retry(() => fetch('/api/health'), { retries: 3, minDelayMs: 100 });
```

## Usage examples

### `deepClone`

Creates a deep copy of plain objects, arrays, `Date`, `Map`, and `Set` (structured-clone–style semantics for JSON-safe data).

```ts
import { deepClone } from '@ts-utility/core';

const original = {
  nested: { count: 1 },
  when: new Date('2024-01-01'),
};
const copy = deepClone(original);
copy.nested.count = 2;
// original.nested.count is still 1
```

### `debounce`

Limits how often a function runs; useful for search boxes, resize handlers, and scroll listeners.

```ts
import { debounce } from '@ts-utility/core';

const onResize = debounce(() => {
  layout.measure();
}, 150);

window.addEventListener('resize', () => onResize());
```

### `groupBy`

Type-safe grouping of array elements by a key returned from an iterator.

```ts
import { groupBy } from '@ts-utility/core';

const rows = [
  { env: 'prod', host: 'a' },
  { env: 'prod', host: 'b' },
  { env: 'staging', host: 'c' },
];
const byEnv = groupBy(rows, (r) => r.env);
// { prod: [...], staging: [...] }
```

### `slugify`

Normalizes strings for URLs and identifiers (lowercase, trimmed, hyphenated).

```ts
import { slugify } from '@ts-utility/core';

slugify('  Hello   World  '); // "hello-world"
```

### `retry`

Retries an async operation with exponential backoff and optional jitter.

```ts
import { retry } from '@ts-utility/core';

const data = await retry(
  async () => {
    const res = await fetch('/api/config');
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  },
  { retries: 5, minDelayMs: 50, maxDelayMs: 2000 },
);
```

## API reference

| Export | Description |
|--------|-------------|
| `deepClone<T>(value: T): T` | Deep clone for plain objects, arrays, `Date`, `Map`, `Set`. |
| `debounce<T extends (...args: unknown[]) => unknown>(fn: T, waitMs: number): T & { cancel(): void }` | Debounced function with `cancel`. |
| `groupBy<T, K extends PropertyKey>(items: T[], keyFn: (item: T) => K): Record<K, T[]>` | Group array items by key. |
| `slugify(input: string, options?)` | URL-safe slug from arbitrary text. |
| `retry<T>(fn: () => Promise<T>, options?)` | Async retry with backoff. |
| `isPlainObject(value: unknown)` | Narrowing guard for plain objects. |
| `omit<T, K extends keyof T>(obj: T, keys: K[])` | Shallow omit of selected keys. |

Types such as `RetryOptions` and `SlugifyOptions` are exported from `@ts-utility/core` (see `src/types`).

## Contributing

1. Fork the repository and create a feature branch from `main`.
2. Install dependencies: `npm ci` (or `pnpm install` / `yarn`).
3. Make changes with tests: `npm test`.
4. Ensure lint passes: `npm run lint`.
5. Open a pull request with a clear description and, when relevant, benchmark or migration notes.

Please keep public APIs small, documented, and backward compatible within semver. Security-sensitive utilities should avoid executing arbitrary code or trusting unvalidated input.

## License

MIT © [Your Name or Organization](LICENSE)
