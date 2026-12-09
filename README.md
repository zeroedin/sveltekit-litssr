# sveltekit-litssr

A demo app that server-side renders [Lit](https://lit.dev/) web components in [SvelteKit](https://svelte.dev/docs/kit) (Svelte 5) with [Declarative Shadow DOM](https://developer.chrome.com/docs/css-ui/declarative-shadow-dom). All UI components come from the [Red Hat Design System](https://ux.redhat.com/) (`@rhds/elements`).

This is the SvelteKit counterpart to the sibling [`nextjs-litssr`](../nextjs-litssr) and [`nuxtjs-litssr`](../nuxtjs-litssr) examples and renders the same pages with the same components.

## Why this has a custom adapter

Unlike React (`@lit-labs/ssr-react`) and Nuxt (`nuxt-ssr-lit`), **there is no maintained SvelteKit Lit SSR package**. The only prior art is [`vekunz/vite-lit-ssr-poc`](https://github.com/vekunz/vite-lit-ssr-poc), a 2024 proof of concept that its author describes as not production-appropriate, Svelte 4 only, and broken on Svelte 5 ("Lit just discards the Declarative Shadow DOM").

So this project implements the adapter:

- a **Svelte markup preprocessor** that rewrites plain `<rh-*>` elements into a generated component,
- a server renderer using `@lit-labs/ssr`,
- a client hydration bootstrap using `@lit-labs/ssr-client`.

Authors still write ordinary custom-element markup:

```svelte
<rh-card>
  <h3 slot="header">Recent Activity</h3>
  <p>…</p>
  <rh-badge number={3} />
</rh-card>
```

## Project structure

```
src/
  assets/app.css              # RHDS tokens + light-DOM shims + page layout
  hooks.client.ts             # Lit hydrate support, before any element module
  lib/
    components/               # AppShell, AppFooter, AudioPlayerSection, handles
    data/                     # Mock data and API helpers
    lit/
      preprocess.js           # auto-wrap <rh-*> + slot/litText rewriting
      LitSsr.svelte           # host + server DSD + client hydration
      client-setup.ts         # registers RHDS elements after hydration
      hydrate.js              # defer-hydration removal / first update
      vite-lit-ssr.js         # virtual:lit-ssr (real on SSR, stub on client)
    server/
      lit-shims.ts            # DOM shim, then element registration (ordered)
      render-custom-element.ts
      render-lit-shadow.ts    # server-only DSD renderer
    rhds/elements.ts          # side-effect element registration
  routes/                     # SvelteKit routes
patches/                      # patch-package patches
vite.config.ts                # SvelteKit config (SvelteKit 3 has no svelte.config.js)
```

### Routes

| Path | Description |
|---|---|
| `/` | Dashboard with stats cards |
| `/products` | Product catalog with detail view (`/products/[id]`) |
| `/orders` | Orders table |
| `/users` | User list |
| `/resources` | Resources with subnav (podcast, video) |
| `/settings` | Settings panel |

## Getting started

Requires Node.js **22.17+** (SvelteKit 3 engine requirement; this project was built with Node 24).

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Building

```bash
npm run build
npm start        # adapter-node output
```

On Netlify, `NETLIFY=true` is set during the build, so `vite.config.ts` selects
`@sveltejs/adapter-netlify` instead of `adapter-node`; `netlify.toml` publishes
`build/` and Netlify discovers the function automatically.

## How it works

### 1. Plain tags, auto-wrapped

`src/lib/lit/preprocess.js` parses every `.svelte` file and, for each element
whose name starts with `rh-`:

- rewrites `<rh-card …>` to `<LitSsr is="rh-card" …>` (and the closing tag),
- injects `import LitSsr from '#lib/lit/LitSsr.svelte';` into the instance script,
- rewrites `slot="header"` to `{...{ slot: 'header' }}`. Svelte otherwise treats
  a `slot` attribute on a child of a component as a **component slot
  assignment** and drops the node; RHDS elements need the attribute on the DOM
  element so their shadow `<slot>` can pick it up,
- adds `litText` for elements whose children are only static text. Elements like
  `rh-readtime` read their light DOM during `connectedCallback`; the SSR DOM shim
  element has no light DOM, so the text is passed explicitly.

### 2. Server rendering

`LitSsr.svelte` imports `renderShadow` from `virtual:lit-ssr`. The Vite plugin
resolves that module differently per environment:

- **SSR:** re-exports `src/lib/server/render-lit-shadow.ts`
- **client:** returns a stub (`renderShadow() => null`), so `@lit-labs/ssr` never
  enters the browser bundle.

On the server the renderer installs pfe-core's DOM shim exactly once, registers
every RHDS element, and uses `@lit-labs/ssr`'s `LitElementRenderer` to produce:

- `<template shadowrootmode="open">…</template>` contents,
- the host attributes reflected during rendering.

`LitSsr.svelte` emits those as the first child of the host (server-only `{@html}`)
followed by the Svelte children as light DOM. The browser's DSD parser consumes
the template and attaches the shadow root.

`lit-shims.ts` imports `@patternfly/pfe-core/ssr-shims.js` as its first side
effect rather than calling `installWindowOnGlobal()` itself, matching the Nuxt
example. `rh-icon`'s SSR entry imports the same module, and the ESM module cache
makes that a no-op, so the shim and its `customElements` registry are created
once. Calling `installWindowOnGlobal()` separately would install a second
registry: `@lit-labs/ssr` 4.1.0's guard checks `globalThis.window`, which its own
shim leaves `undefined`. pfe-core stays external in `vite.config.ts` so Node
resolves the real shim under the `node` condition instead of the no-op
`import`/`default` target.

`lit-shims.ts` then statically imports `rhds/elements.ts`, immediately after the
shim. Both imports must stay static and in that order. Several element modules
touch `document` at module-evaluation time (`rh-select` → pfe-core's
`ComboboxController`), and Netlify's framework-function bundler flattens dynamic
imports, hoisting their external imports above the importing module's static
ones. A dynamic `await import('../rhds/elements.js')` therefore evaluated the
elements before the shim and failed on Netlify with
`ReferenceError: document is not defined`; the static chain survives that
bundling.

### 3. Client hydration

- `src/hooks.client.ts` imports `@lit-labs/ssr-client/lit-element-hydrate-support.js`
  before any Lit element module, so Lit adopts the declarative shadow root rather
  than creating a new one and honours `defer-hydration`.
- RHDS elements are registered **after Svelte hydration** (`+layout.svelte`
  dynamically imports `client-setup.ts` in `onMount`). Several elements mutate
  their light DOM in their own `connectedCallback` — `rh-avatar` calls
  `normalize()`, removing whitespace text nodes — and `defer-hydration` only
  gates LitElement's base callback, not subclass overrides. Defining elements
  before hydration corrupted Svelte's hydration cursor.
- Each `LitSsr` wrapper removes `defer-hydration` on mount and triggers the first
  update (`hydrate.js`).
- After the element upgrades, a `$effect` re-applies props as **properties**.
  Svelte sets attributes while the element is still undefined; properties such
  as `rh-select`'s `value` only take effect when assigned directly.
- `false`/`null`/`undefined` props are omitted from the host spread. Svelte
  serializes a `false` value in a spread as `attr="false"`, which Lit boolean
  properties treat as **true** (all chips would be checked, all menu items
  disabled).

### 4. Icons

`rh-icon` lazy-loads icons with a runtime bare specifier
(`import(\`@rhds/icons/${set}/${icon}.js\`)`). Browsers cannot resolve bare
specifiers, so the client setup replaces `RhIcon.resolve` with a lookup over
`import.meta.glob('../../../node_modules/@rhds/icons/{standard,social,ui,microns}/*.js')`,
which Vite emits as lazy chunks.

### 5. Color scheme

Vite's default CSS minifier (Lightning CSS) downlevels `light-dark()` into
`--lightningcss-light/dark` variables resolved against `prefers-color-scheme` at
`:root`, which freezes the theme to the OS setting and breaks
`rh-scheme-toggle`. `build.cssTarget` targets browsers that support
`light-dark()` natively so the function is preserved and resolved per element.

### 6. Patches

`patch-package` applies the patches in `patches/` on `postinstall`.

- **`@rhds+elements+4.2.2.patch`** — the same two `rh-progress-stepper` fixes as
  the Next/Nuxt examples: call `computeIcon()` in `rh-progress-step`'s
  `connectedCallback`, and stop `rh-progress-stepper` adding an empty CSS class.

## Differences from the Next.js / Nuxt examples

- **Auto-wrapping** runs through a Svelte markup preprocessor, not a JSX/Vite
  createElement hook. It wraps tags, rewrites slot attributes, and passes static
  light DOM text.
- **SvelteKit 3** keeps configuration in `vite.config.ts` (no `svelte.config.js`)
  and uses `#lib` subpath imports instead of `$lib`.
- **Elements register after hydration** because some RHDS elements mutate their
  light DOM on connect.
- **Loading UI** uses a `navigating` route-progress bar instead of Next's
  per-route `loading.tsx` skeletons.
- **`bind:this` on an `rh-*` tag** binds the generated wrapper component, not the
  host element; use a DOM query or bind on a parent instead.

## Caveats

- The preprocessor handles elements, plain attributes, `slot`, and static text.
  Svelte component named slots inside Lit markup are not supported.
- Boolean props are omitted when false (correct for Lit). If an element needs the
  literal string `"false"` for a non-boolean attribute, pass `"false"` as a
  string.
- Only static text children are passed to the server element as `litText`; text
  produced by expressions or other components is not visible during SSR
  `connectedCallback`.
