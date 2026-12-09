<script lang="ts">
  import { onMount } from 'svelte';

  let { children }: { children?: any } = $props();
  let mounted = $state(false);

  onMount(() => {
    mounted = true;
  });
</script>

{#if mounted}
  {@render children?.()}
{/if}
