// Server-only entry point for the `virtual:lit-ssr` module.
//
// `lit-shims` installs the DOM shim and registers every RHDS element in one
// static, ordered chain (see the comment there for why the order matters).
// It must be the first import so both happen before the renderer or any page
// module evaluates.
import './lit-shims.js';
import { LitElementRenderer } from '@lit-labs/ssr/lib/lit-element-renderer.js';
import { renderCustomElement } from './render-custom-element.js';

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
