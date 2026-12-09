<script lang="ts">
  import { onMount } from 'svelte';
  import '../assets/app.css';
  import AppShell from '#lib/components/AppShell.svelte';

  let { children } = $props();

  onMount(() => {
    // Register RHDS elements only after Svelte has hydrated. Otherwise their
    // connectedCallback can mutate the light DOM before hydration finishes
    // (see hooks.client.ts).
    import('#lib/lit/client-setup').catch((error) => console.error(error));
  });
</script>

<AppShell>
  {@render children()}
</AppShell>
