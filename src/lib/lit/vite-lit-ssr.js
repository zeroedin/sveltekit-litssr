import { fileURLToPath } from 'node:url';

const VIRTUAL_ID = 'virtual:lit-ssr';
const RESOLVED_ID = '\0' + VIRTUAL_ID;

// Absolute path to the server-only renderer. Using a path (rather than a bare
// specifier or $lib alias) keeps this import out of the client graph and lets
// Vite resolve it in the SSR environment.
const serverModule = fileURLToPath(new URL('../server/render-lit-shadow.ts', import.meta.url));

/**
 * `virtual:lit-ssr` resolves to the real @lit-labs/ssr renderer in the SSR
 * environment and to a no-op stub in the browser.
 *
 * @returns {import('vite').Plugin}
 */
export function litSsrVirtual() {
  return {
    name: 'lit-ssr-virtual',
    enforce: 'pre',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },
    load(id) {
      if (id !== RESOLVED_ID) return;

      // Vite environments: 'client' | 'ssr'.
      const isServer = this.environment?.name === 'ssr';
      if (isServer) {
        return `export { renderShadow } from ${JSON.stringify(serverModule)};`;
      }
      return `export function renderShadow() { return null; }`;
    },
  };
}
