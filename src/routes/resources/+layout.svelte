<script lang="ts">
  import ResourcesSubnav from '#lib/components/ResourcesSubnav.svelte';

  let { children } = $props();
</script>

<div class="page-grid">
  <div class="page-header">
    <h1>Resources</h1>
  </div>

  <ResourcesSubnav />

  {@render children()}
</div>
