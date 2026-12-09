<script lang="ts">
  const iframe =
    '<template><iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="Rick Astley - Never Gonna Give You Up" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></template>';
</script>

<div style="display: flex; flex-direction: column; gap: 24px">
  <rh-card>
    <h3 slot="header">Rick Astley — Never Gonna Give You Up</h3>
    <rh-video-embed>
      <img
        slot="thumbnail"
        src="https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg"
        alt="Rick Astley - Never Gonna Give You Up video thumbnail"
      />
      {@html iframe}
      <p slot="caption">
        The classic 1987 hit that became the internet's most beloved meme. You
        just got rickrolled.
      </p>
    </rh-video-embed>
  </rh-card>
</div>
