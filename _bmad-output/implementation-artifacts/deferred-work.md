# Deferred Work

## Deferred from: code review of story-3.3 (2025-07-24)

- `visibilitychange` refetch can drop in-flight optimistic `addTodo` — if `addTodo` is in-flight when tab regains focus, the refetch overwrites state and the optimistic temp-ID todo is lost. Self-healing on next refetch, no data loss. Extremely low probability (requires tab switch during ~200ms network roundtrip window).
- `content-visibility: auto` may cause minor scroll jumps with variable-height items — items using long wrapped text have variable heights, but `contain-intrinsic-size: auto 60px` uses 60px as the initial estimate. First scroll past these items may cause a subtle height adjustment. Known accepted tradeoff of `content-visibility: auto`; the `auto` keyword caches real sizes after first paint.
