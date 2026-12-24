<script lang="ts">
  let { verset, ref }: { verset: string; ref: string } = $props();
</script>

<figure class="verset">
  <blockquote>« {verset} »</blockquote>
  <figcaption>{ref}</figcaption>
</figure>
