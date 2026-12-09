// Must evaluate before any Lit element module. It teaches LitElement to adopt
// the declarative shadow root instead of creating a new one, and to honour
// `defer-hydration`.
//
// RHDS elements themselves are registered *after* Svelte hydration (see
// +layout.svelte). Several elements mutate their light DOM in their own
// connectedCallback (e.g. rh-avatar calls normalize(), removing whitespace text
// nodes); `defer-hydration` only gates LitElement's base callback, not subclass
// overrides, so defining elements before hydration would corrupt Svelte's
// hydration cursor.
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
