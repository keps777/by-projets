<script lang="ts">
  let { v }: { v: { texte: string; ref: string } } = $props();
</script>

<figure>
  <blockquote>« {v.texte} »</blockquote>
  <figcaption class="rubrique">{v.ref}</figcaption>
</figure>

<style>
  figure { margin: 14px 8px; text-align: center; }
  blockquote { margin: 0 0 6px; font-family: var(--serif); font-size: 18px; line-height: 1.5; }
</style>
