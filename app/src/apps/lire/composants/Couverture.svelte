<script lang="ts">
  // La couverture : le titre et l'auteur, à l'encre.
  let { titre, auteur = '', href }: { titre: string; auteur?: string; href: string } = $props();
</script>

<a class="couv" class:long={titre.length > 34} {href}>
  <span class="t">{titre}</span>
  <span class="a">{auteur}</span>
</a>

<style>
  .couv { width: 176px; height: 250px; box-sizing: border-box; margin: 0 auto; padding: 24px 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; overflow: hidden; border-radius: 4px 12px 12px 4px; background: var(--encre); color: var(--papier); text-decoration: none; }
  .t { font-family: var(--serif); font-size: 27px; line-height: 1.08; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 6; line-clamp: 6; -webkit-box-orient: vertical; }
  .long .t { font-size: 21px; line-height: 1.15; }
  .a { font-size: 12px; font-weight: 600; flex: none; }
</style>
