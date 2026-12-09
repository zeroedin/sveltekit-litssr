// Server-only entry point for the `virtual:lit-ssr` module.
//
// Import order is deliberate:
//   1. `./lit-shims` installs `document`, `customElements`, etc. before any
//      RHDS module evaluates (their controllers read `document` at import).
//   2. The Lit SSR renderer.
//   3. RHDS element registration, awaited so it is guaranteed to run after the
//      shim regardless of bundler import order.
import './lit-shims.js';
import { LitElementRenderer } from '@lit-labs/ssr/lib/lit-element-renderer.js';
import { renderCustomElement } from './render-custom-element.js';

await import('../rhds/elements.js');

// pfe-core's shim opts in through the deprecated global flag; use the supported
// renderOptions API instead so Lit does not warn per element.
(globalThis as Record<string, unknown>).litSsrCallConnectedCallback = false;
LitElementRenderer.renderOptions.push(() => ({ connectedCallback: true }));

export interface LitShadow {
  templateHtml: string;
  elementAttributes: Record<string, string>;
}

export function renderShadow(
  tagName: string,
  props: Record<string, unknown> = {},
): LitShadow | null {
  // Only registered custom elements get declarative shadow DOM.
  if (!customElements.get(tagName)) return null;

  const { shadowContents, elementAttributes, templateAttributes } = renderCustomElement(
    tagName,
    props,
  );

  const templateAttrs = Object.entries(templateAttributes)
    .map(([name, value]) => (value === '' ? ` ${name}` : ` ${name}="${value}"`))
    .join('');

  return {
    templateHtml: `<template${templateAttrs}>${shadowContents}</template>`,
    elementAttributes,
  };
}
