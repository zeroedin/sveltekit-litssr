// Client-side element registration, dynamically imported after Svelte
// hydration from +layout.svelte.
//
// Order matters: `lit-element-hydrate-support` (hooks.client.ts) has already
// evaluated; rh-icon is imported first so its static `resolve` can be replaced
// before the rest of the elements register.
import { RhIcon } from '@rhds/elements/rh-icon/rh-icon.js';
import '#lib/rhds/elements';

// `rh-icon` lazy-loads icon modules with a runtime bare specifier:
//   import(`@rhds/icons/${set}/${icon}.js`)
// Browsers cannot resolve bare specifiers, so point the loader at Vite's glob
// of the installed icon modules. They become lazily loaded chunks.
const iconModules = import.meta.glob<{ default?: unknown }>(
  '../../../node_modules/@rhds/icons/{standard,social,ui,microns}/*.js',
);

(RhIcon as unknown as {
  resolve: (set: string, icon: string) => Promise<unknown>;
}).resolve = (set: string, icon: string) => {
  const load = iconModules[`../../../node_modules/@rhds/icons/${set}/${icon}.js`];
  return load
    ? load().then((mod: { default: { cloneNode: (deep: boolean) => unknown } }) =>
        mod.default.cloneNode(true),
      )
    : Promise.reject(new Error(`Unknown icon: ${set}/${icon}`));
};
