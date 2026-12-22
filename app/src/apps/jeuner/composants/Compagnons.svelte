<script lang="ts">
  // « Avec qui » : un simple texte saisi par l'utilisateur, montré en initiales.
  let { avec, titre, sous }: { avec: string; titre: string; sous: string } = $props();
  const noms = $derived(['Toi', ...avec.split(/,|&| et /i).map((n) => n.trim()).filter(Boolean)].slice(0, 4));
</script>

<div class="carte ligne">
  <span class="pastilles" aria-hidden="true">{#each noms as n, i (i)}<span class="pastille">{n.charAt(0).toUpperCase()}</span>{/each}</span>
  <span class="corps"><span class="titre-carte">{titre}</span><span class="sous">{sous}</span></span>
</div>

<style>
  .pastilles { display: flex; flex: none; }
</style>
