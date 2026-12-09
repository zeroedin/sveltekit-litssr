<script lang="ts">
  import AudioPlayerSection from '#lib/components/AudioPlayerSection.svelte';
  import ClientOnly from '#lib/components/ClientOnly.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: 24px">
  <ClientOnly>
    <AudioPlayerSection />
  </ClientOnly>
</div>
