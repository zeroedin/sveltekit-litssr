import MagicString from 'magic-string';
import { parse } from 'svelte/compiler';

const IMPORT = `import LitSsr from '#lib/lit/LitSsr.svelte';`;
const LIT_TAG = /^rh-/;

/**
 * Rewrites plain `<rh-*>` elements into the generated `<LitSsr>` wrapper:
 *
 *   <rh-card color="green">…</rh-card>
 *   → <LitSsr is="rh-card" color="green">…</LitSsr>
 *
 * and injects `import LitSsr from '#lib/lit/LitSsr.svelte';` into the
 * component's instance script. Authors never write the wrapper, and nested
 * custom elements inside light DOM are wrapped too.
 *
 * Svelte treats `slot="name"` on a child of a component as a component slot
 * assignment, not as an attribute. Inside Lit markup the `slot` attribute must
 * end up on the DOM element (RHDS elements slot their light children in shadow
 * DOM), so it is rewritten to a spread attribute:
 *
 *   <h3 slot="header">  →  <h3 {...{ slot: 'header' }}>
 *
 * @returns {import('svelte/compiler').Preprocessor}
 */
export function litSsrPreprocess() {
  return {
    name: 'lit-ssr-auto-wrap',
    markup({ content, filename }) {
      if (filename?.includes('/node_modules/') || filename?.includes('/.svelte-kit/')) {
        return;
      }
      if (!content.includes('<rh-')) {
        return;
      }

      /** @type {import('svelte/compiler').AST} */
      const ast = parse(content, { modern: true });
      const s = new MagicString(content);
      const seen = new WeakSet();
      let changed = false;

      /**
       * @param {any} el
       * @param {string} source
       */
      const rewriteSlotAttributes = (el, source) => {
        if (!Array.isArray(el.attributes)) return;
        for (const attr of el.attributes) {
          if (attr.type !== 'Attribute' || attr.name !== 'slot') continue;
          seen.add(attr);

          let valueSource;
          if (Array.isArray(attr.value)) {
            const text = attr.value.map((v) => v.data ?? '').join('');
            valueSource = JSON.stringify(text);
          } else if (attr.value?.type === 'ExpressionTag') {
            const expr = attr.value.expression;
            valueSource = `(${source.slice(expr.start, expr.end)})`;
          } else {
            continue;
          }

          s.overwrite(attr.start, attr.end, `{...{ slot: ${valueSource} }}`);
          changed = true;
        }
      };

      /**
       * @param {any} node
       * @param {boolean} inLit
       */
      const visit = (node, inLit) => {
        if (!node || typeof node !== 'object' || seen.has(node)) return;
        seen.add(node);

        const isLit =
          node.type === 'RegularElement' &&
          typeof node.name === 'string' &&
          LIT_TAG.test(node.name);

        if (isLit) {
          rewriteSlotAttributes(node, content);
          wrap(node);
        } else if (inLit) {
          rewriteSlotAttributes(node, content);
        }

        const childInLit = inLit || isLit;
        for (const key of Object.keys(node)) {
          if (
            key === 'parent' ||
            key === 'loc' ||
            key === 'metadata' ||
            key === 'leadingComments' ||
            key === 'trailingComments'
          ) {
            continue;
          }
          const value = node[key];
          if (Array.isArray(value)) {
            for (const child of value) visit(child, childInLit);
          } else if (value && typeof value === 'object') {
            visit(value, childInLit);
          }
        }
      };

      /**
       * Static text children, used as the element's light DOM text on the
       * server (see RenderCustomElement). Elements like rh-readtime snapshot
       * their text during connectedCallback.
       * @param {any} node
       */
      const staticText = (node) => {
        const nodes = node.fragment?.nodes ?? [];
        if (!nodes.length) return '';
        if (!nodes.every((n) => n.type === 'Text' || n.type === 'Comment')) return '';
        return nodes
          .filter((n) => n.type === 'Text')
          .map((n) => n.data)
          .join('')
          .trim();
      };

      /** @param {any} node */
      const wrap = (node) => {
        const name = node.name;
        const text = staticText(node);
        // Expression attribute: a JSON string literal embedded in a quoted HTML
        // attribute breaks on escaped quotes/newlines in the text.
        const extra = text ? ` litText={${JSON.stringify(text)}}` : '';
        // Opening tag: <rh-card …> → <LitSsr is="rh-card" …>
        s.overwrite(
          node.start + 1,
          node.start + 1 + name.length,
          `LitSsr is="${name}"${extra}`,
        );

        // Closing tag, unless the element is self-closing.
        const source = content.slice(node.start, node.end);
        if (!/\/>\s*$/.test(source)) {
          const close = content.lastIndexOf(`</${name}`, node.end);
          if (close >= node.start) {
            s.overwrite(close + 2, close + 2 + name.length, 'LitSsr');
          }
        }
        changed = true;
      };

      visit(ast.fragment, false);

      if (!changed) {
        return;
      }

      if (!content.includes('#lib/lit/LitSsr.svelte')) {
        if (ast.instance) {
          const openEnd = content.indexOf('>', ast.instance.start) + 1;
          s.appendLeft(openEnd, `\n  ${IMPORT}`);
        } else {
          s.prepend(`<script>\n  ${IMPORT}\n</script>\n`);
        }
      }

      return {
        code: s.toString(),
        map: s.generateMap({ hires: true, source: filename }),
      };
    },
  };
}
