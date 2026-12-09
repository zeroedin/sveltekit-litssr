import nodeAdapter from '@sveltejs/adapter-node';
import netlifyAdapter from '@sveltejs/adapter-netlify';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { litSsrPreprocess } from './src/lib/lit/preprocess.js';
import { litSsrVirtual } from './src/lib/lit/vite-lit-ssr.js';

export default defineConfig(async () => ({
  plugins: [
    litSsrVirtual(),
    ...(await sveltekit({
      // Netlify CI sets NETLIFY=true; use its adapter there and a plain Node
      // server locally (so `npm run build && npm start` works).
      adapter: process.env.NETLIFY ? netlifyAdapter() : nodeAdapter(),
      // Rewrite plain <rh-*> elements into the LitSsr wrapper before Svelte
      // compiles the component, so authors write ordinary custom-element markup.
      preprocess: [litSsrPreprocess(), vitePreprocess()],
    })),
  ],

  build: {
    // Preserve light-dark() for per-element color-scheme resolution (same fix
    // as the Next/Nuxt examples; Lightning CSS otherwise freezes it to the OS
    // scheme).
    cssTarget: ['chrome123', 'safari17.5', 'firefox120'],
  },

  ssr: {
    // Keep pfe-core external so Node resolves its conditional exports at
    // runtime: `ssr-shims.js` maps `node` to the real DOM shim and
    // `import`/`default` to a no-op. The shim must also stay the same module
    // instance `rh-icon` imports, so it installs exactly once.
    external: ['@patternfly/pfe-core'],
    resolve: {
      // Resolve package exports with the `node` condition on the server (the
      // Vite equivalent of Next's `resolve.conditionNames`).
      conditions: ['node', 'module', 'development|production'],
    },
  },
}));
