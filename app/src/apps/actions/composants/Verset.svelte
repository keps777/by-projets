<script lang="ts">
  let { verset }: { verset: { texte: string; ref: string } } = $props();
</script>

<figure class="verset" style="margin: 0">
  <blockquote>« {verset.texte} »</blockquote>
  <cite>{verset.ref} · Louis Segond 1910</cite>
</figure>
