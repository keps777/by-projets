<script lang="ts">
  let { titre, texte }: { titre: string; texte: string } = $props();
</script>

<div class="vide"><h2>{titre}</h2><p class="discret">{texte}</p></div>

<style>
  .vide { text-align: center; padding: 18px 12px; }
  h2 { margin: 0 0 6px; font-size: 24px; }
  p { margin: 0; line-height: 1.5; }
</style>
