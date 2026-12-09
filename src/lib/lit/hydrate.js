// Port of nuxt-ssr-lit's hydration helper.
//
// Elements are marked `defer-hydration` on the server so Lit does not upgrade
// and re-render before the client is ready. The wrapper removes the attribute
// on mount and runs the first update, which adopts the declarative shadow root.

// Lit elements connected early by an element inside them; each hydrates when
// its own wrapper mounts.
const connectedEarly = new WeakSet();

/**
 * @param {Partial<HTMLElement> & {
 *   hasUpdated?: boolean;
 *   performUpdate?: () => void;
 *   shadowRoot?: { querySelectorAll: (s: string) => ArrayLike<any> } | null;
 * } | null | undefined} el
 */
export function hydrateLitElement(el) {
  if (!el || (!el.hasAttribute?.('defer-hydration') && !connectedEarly.has(el))) {
    return;
  }
  for (const ancestor of unhydratedLitAncestors(el)) {
    ancestor.removeAttribute?.('defer-hydration');
    connectedEarly.add(ancestor);
  }
  el.removeAttribute?.('defer-hydration');
  hydrate(el);
}

function unhydratedLitAncestors(el) {
  const ancestors = [];
  for (let ancestor = el.parentElement; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor.hasAttribute?.('defer-hydration') && ancestor.hasUpdated === false) {
      ancestors.unshift(ancestor);
    }
  }
  return ancestors;
}

function hydrate(el) {
  const rendered = Array.from(el.shadowRoot?.querySelectorAll('[defer-hydration]') ?? []);
  if (el.hasUpdated === false) {
    try {
      el.performUpdate?.();
    } catch (error) {
      // Report the way Lit does, without routing it through Svelte's handler.
      Promise.reject(error);
    }
  }
  for (const child of rendered) {
    if (!child.hasAttribute?.('defer-hydration')) {
      hydrate(child);
    }
  }
}
