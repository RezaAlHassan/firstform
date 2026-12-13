# Animations (pulled from makerslab.framer.ai)

- `appear/<page>.json`: entrance ("appear") animations per page. Keys are element hashes. Each has `initial` and `animate` states plus a spring or tween `transition`. `breakpoints` maps hashes to media queries.
- `animator.js`: Framer's inline appear-animation runtime, plus the bootstrap that applies the JSON.
- `runtime/*.mjs`: the Framer/motion module bundles. Hover, loop and marquee effects live inside the component modules (the hashed filenames).
