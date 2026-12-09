<script lang="ts">
  import { goto } from '$app/navigation';
  import { navigating, page } from '$app/state';
  import { tick, onMount } from 'svelte';
  import AppFooter from './AppFooter.svelte';
  import ClientOnly from './ClientOnly.svelte';

  let { children }: { children?: any } = $props();

  const navItems = [
    { href: '/products', label: 'Products' },
    { href: '/orders', label: 'Orders' },
    { href: '/users', label: 'Users' },
    { href: '/resources', label: 'Resources' },
    { href: '/settings', label: 'Settings' },
  ];

  let isDark = $state(false);
  const path = $derived(page.url.pathname);
  const isNavigating = $derived(!!navigating.to);

  function isActive(href: string) {
    return href === '/' ? path === '/' : path.startsWith(href);
  }

  function checkDark() {
    const scheme = localStorage.getItem('rhdsColorScheme');
    if (scheme === 'dark') {
      isDark = true;
      return;
    }
    if (scheme === 'light') {
      isDark = false;
      return;
    }
    isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  // Route same-origin clicks on anchors rendered inside a shadow root (e.g. an
  // rh-cta's <a href>) through the SvelteKit router. Light DOM links are
  // intercepted by SvelteKit itself.
  function onDocumentClick(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    const composed = event.composedPath();
    const anchor = composed.find(
      (el): el is HTMLAnchorElement => el instanceof HTMLAnchorElement,
    );
    if (!anchor) return;
    if (!composed.some((el) => el instanceof ShadowRoot)) return;
    const url = new URL(anchor.href, window.location.origin);
    if (url.origin !== window.location.origin) return;
    if (anchor.target && anchor.target !== '_self') return;
    event.preventDefault();
    goto(url.pathname + url.search + url.hash);
  }

  // Force rh-navigation-primary into the correct responsive state on mount
  // (same workaround as the Next/Nuxt examples).
  async function syncNavigation() {
    const el = document.querySelector('rh-navigation-primary') as
      | (HTMLElement & {
          compact?: boolean;
          linksCompact?: boolean;
          _hamburgerOpen?: boolean;
          _linksMenuOpen?: boolean;
          updateComplete?: Promise<boolean>;
          requestUpdate?: () => void;
        })
      | null;
    if (!el) return;

    el.requestUpdate?.();
    await el.updateComplete;

    const isCompact = el.offsetWidth < 1200;
    const isLinksCompact = el.offsetWidth < 1440;
    el.compact = isCompact;
    el.linksCompact = isLinksCompact;
    if (!isCompact) el._hamburgerOpen = true;
    if (!isLinksCompact) el._linksMenuOpen = true;
    el.requestUpdate?.();
    await el.updateComplete;

    el.shadowRoot?.querySelector('#container')?.classList.toggle('compact', isCompact);
    el.shadowRoot?.querySelector('#container')?.classList.remove('dehydrated');
    if (!isCompact) el.shadowRoot?.querySelector('#hamburger')?.setAttribute('open', '');
    if (!isLinksCompact) el.shadowRoot?.querySelector('#links-menu')?.setAttribute('open', '');
  }

  onMount(() => {
    checkDark();
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', checkDark);

    const toggle = document.querySelector('rh-scheme-toggle');
    const observer = toggle
      ? new MutationObserver(() => checkDark())
      : undefined;
    observer?.observe(toggle!, { attributes: true, attributeFilter: ['scheme'] });

    document.addEventListener('click', onDocumentClick);
    // Elements register after hydration (see +layout.svelte); wait for the nav
    // definition before applying the responsive workaround.
    customElements
      .whenDefined('rh-navigation-primary')
      .then(() => tick())
      .then(syncNavigation);

    return () => {
      mediaQuery.removeEventListener('change', checkDark);
      observer?.disconnect();
      document.removeEventListener('click', onDocumentClick);
    };
  });
</script>

<div class="route-progress" class:active={isNavigating}></div>

<rh-skip-link href="#main-content">Skip to main content</rh-skip-link>

<rh-announcement dismissable color-palette={isDark ? 'darker' : 'lighter'}>
  Welcome to <strong>Product Hub</strong> — a SvelteKit + Red Hat Design System demo
  showcasing Lit SSR with all RHDS components.
</rh-announcement>

<rh-navigation-primary site-name="Product Hub" site-href="/">
  {#each navItems as item (item.href)}
    <rh-navigation-primary-item>
      <a href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>
        {item.label}
      </a>
    </rh-navigation-primary-item>
  {/each}
  <div slot="dropdowns" style="display: flex; align-items: center; justify-content: center; height: 100%">
    <rh-scheme-toggle />
  </div>
</rh-navigation-primary>

<main id="main-content">
  {@render children?.()}
</main>

<rh-back-to-top href="#main-content" />

<ClientOnly>
  <AppFooter />
</ClientOnly>
