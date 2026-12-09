<script lang="ts">
  import { page } from '$app/state';

  const sections = [
    { href: '/resources', label: 'Documentation' },
    { href: '/resources/video', label: 'Video' },
    { href: '/resources/podcast', label: 'Podcast' },
  ];

  const path = $derived(page.url.pathname);
</script>

<rh-subnav>
  {#each sections as section (section.href)}
    <rh-navigation-link current-page={path === section.href || undefined}>
      <a href={section.href}>{section.label}</a>
    </rh-navigation-link>
  {/each}
</rh-subnav>
