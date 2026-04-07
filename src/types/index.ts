/**
 * Shared types for @ts-utility/core public API.
 */

/** Values that {@link import('../index.js').deepClone} can recurse into meaningfully. */
export type DeepCloneable =
  | null
  | undefined
  | string
  | number
  | boolean
  | Date
  | Map<unknown, unknown>
  | Set<unknown>
  | readonly unknown[]
  | Record<string, unknown>;

/** Keys allowed for {@link import('../index.js').groupBy} result maps. */
export type GroupKey = PropertyKey;

/** Options for {@link import('../index.js').slugify}. */
export interface SlugifyOptions {
  /** Character between words; default `-`. */
  readonly separator?: string;
  /** When false, preserves original casing. Default true. */
  readonly lowerCase?: boolean;
}

/** Options for {@link import('../index.js').retry}. */
export interface RetryOptions {
  /** Max retry attempts after the first failure (default 3). */
  readonly retries?: number;
  /** Initial backoff in ms (default 100). */
  readonly minDelayMs?: number;
  /** Cap for backoff in ms (default 30000). */
  readonly maxDelayMs?: number;
  /** Multiplier per failure (default 2). */
  readonly factor?: number;
  /** Randomize delay between 50% and 100% of computed delay (default true). */
  readonly jitter?: boolean;
}

/** Result shape for paginated list helpers (reserved for future modules). */
export interface PageResult<T> {
  readonly items: readonly T[];
  readonly nextCursor?: string;
}
