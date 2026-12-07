// Content that still awaits approval lives in src/data/pending.ts, which is git-excluded.
// It is loaded only by `astro dev`; production builds ignore it even when the file exists.
const files = import.meta.glob('./data/pending.ts', { eager: true }) as Record<string, any>;
export const pending: { focus?: Record<string, { summary?: string; evidence?: string[] }> } =
  import.meta.env.DEV ? (Object.values(files)[0] ?? {}) : {};
