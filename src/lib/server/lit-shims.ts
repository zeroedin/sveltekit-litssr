// Server-only DOM shim for rendering Red Hat Design System components with
// @lit-labs/ssr.
//
// Import order is deliberate and must stay static: the shim has to be
// evaluated before any RHDS element module, several of which touch
// `document` at module-evaluation time (e.g. rh-select -> pfe-core's
// ComboboxController). Netlify's framework-function bundler flattens dynamic
// imports and hoists their external imports, so an `await import()` of the
// elements does not preserve order there — keep these two imports adjacent
// and in this order.
//
// `@patternfly/pfe-core/ssr-shims.js` is imported exactly once. `rh-icon`'s
// SSR entry imports the same module; because an ESM module evaluates once,
// that later import is a no-op, so the shim — and its single customElements
// registry — is installed exactly once.
//
// Do not also call `installWindowOnGlobal()` here. In @lit-labs/ssr 4.1.0 its
// idempotence guard checks only `globalThis.window`, which the shim itself
// leaves undefined, so a second call replaces globalThis.customElements and
// orphans every element registered against the first registry.
//
// pfe-core is kept external (see vite.config.ts), so Node resolves its
// conditional exports at runtime and picks the real shim under `node` rather
// than the no-op `import`/`default` target.
import '@patternfly/pfe-core/ssr-shims.js';
import '../rhds/elements.js';
