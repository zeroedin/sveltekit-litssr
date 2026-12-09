import { LitElementRenderer } from '@lit-labs/ssr/lib/lit-element-renderer.js';
import { getElementRenderer } from '@lit-labs/ssr/lib/element-renderer.js';
import { collectResultSync } from '@lit-labs/ssr/lib/render-result.js';

/**
 * Server-side element renderer modelled on @lit-labs/ssr-react's
 * `renderCustomElement`. Returns the declarative shadow DOM contents, the
 * reflected host attributes, and the `<template>` attributes.
 */
const HOST_ONLY_PROPS = new Set([
  'class',
  'style',
  'is',
  'key',
  'ref',
  'slot',
  'children',
  'textContent',
  '$$slots',
  '$$scope',
]);

const toCamelCase = (name: string) =>
  name.replace(/-([a-z0-9])/g, (_match, char: string) => char.toUpperCase());

function hasElementProperty(element: object, name: string): boolean {
  if (!name || name.startsWith('_')) return false;
  let proto: object | null = element;
  while (proto && proto !== Object.prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(proto, name);
    if (descriptor) {
      return (
        descriptor.get !== undefined ||
        descriptor.set !== undefined ||
        descriptor.value !== undefined
      );
    }
    proto = Object.getPrototypeOf(proto);
  }
  return false;
}

export interface RenderCustomElementResult {
  shadowContents: string;
  elementAttributes: Record<string, string>;
  templateAttributes: Record<string, string>;
}

export function renderCustomElement(
  tagName: string,
  props: Record<string, unknown> = {},
): RenderCustomElementResult {
  const renderInfo = {
    elementRenderers: [LitElementRenderer],
    customElementInstanceStack: [],
    customElementHostStack: [],
    eventTargetStack: [],
    slotStack: [],
    deferHydration: false,
  };

  const renderer = getElementRenderer(renderInfo, tagName);

  if (renderer.element !== undefined) {
    for (const [name, value] of Object.entries(props)) {
      if (HOST_ONLY_PROPS.has(name)) continue;
      // Svelte event props are `on<event>` functions; they are attached to the
      // host element by Svelte, not set on the Lit element.
      if (/^on[a-z]/.test(name) && typeof value === 'function') continue;
      if (value === false || value === null || value === undefined) continue;

      const propertyName = toCamelCase(name);
      const useProperty =
        hasElementProperty(renderer.element, propertyName) &&
        (typeof value === 'boolean' ||
          typeof value === 'number' ||
          typeof value === 'object' ||
          !name.includes('-'));

      if (useProperty) {
        renderer.setProperty(propertyName, value);
      } else {
        renderer.setAttribute(name, value === true ? '' : String(value));
      }
    }
  }

  // The SSR DOM shim element has no light DOM or textContent. Give it the
  // static light DOM text so elements that read it while connecting (e.g.
  // rh-readtime's `%t` template) render the same value the client will render.
  if (renderer.element !== undefined && typeof props.textContent === 'string') {
    (renderer.element as { textContent?: string }).textContent = props.textContent;
  }

  renderer.connectedCallback();

  renderInfo.customElementInstanceStack.push(renderer);
  renderInfo.customElementHostStack.push(renderer);

  const shadowResult = renderer.renderShadow(renderInfo);
  const shadowContents = shadowResult === undefined ? '' : collectResultSync(shadowResult);

  const elementAttributes: Record<string, string> = {};
  if (renderer.element !== undefined) {
    const { attributes } = renderer.element;
    for (let i = 0; i < attributes.length; i++) {
      const attribute = attributes[i];
      elementAttributes[attribute.name] = attribute.value;
    }
  }

  const { mode = 'open', delegatesFocus } = renderer.shadowRootOptions ?? {};
  const templateAttributes: Record<string, string> = {
    shadowroot: mode,
    shadowrootmode: mode,
    ...(delegatesFocus ? { shadowrootdelegatesfocus: '' } : {}),
  };

  return { shadowContents, elementAttributes, templateAttributes };
}
