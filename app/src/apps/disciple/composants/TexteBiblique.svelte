<script lang="ts">
  // Le passage d'une leçon, lu dans les Bibles intégrées (dans la version retenue pour la lecture).
  import { VERSIONS, chargerLivre, positionRetenue, referenceTexte } from '../../../data/actions/bible.ts';
  import { lirePassage, versetsDe } from '../passage.ts';

  let { passage }: { passage: string } = $props();
  const p = $derived(lirePassage(passage));
  const version = positionRetenue().v;
  const court = VERSIONS.find((v) => v.id === version)?.court ?? version;
</script>

{#if p}
  <div class="carte texte">
    {#await chargerLivre(version, p.livre)}
      <p class="discret">{passage}…</p>
    {:then livre}
      <p class="ecriture">{#each versetsDe(livre, p) as v (v.n)}<sup>{v.n}</sup>{v.texte} {/each}</p>
      <p class="sous">{referenceTexte(p.livre, p.chapitre, p.de === null ? [] : versetsDe(livre, p).map((v) => v.n), version)} · {court}</p>
    {:catch}
      <p class="discret">{passage} : texte indisponible hors ligne pour l’instant.</p>
    {/await}
  </div>
{:else if passage}
  <div class="carte"><p class="ecriture">{passage}</p></div>
{/if}

<style>
  .texte { max-height: 216px; overflow-y: auto; }
  p { margin: 0; }
  sup { font-size: 11px; margin-right: 3px; color: var(--gris); }
  .sous { margin-top: 10px; font-size: 13px; color: var(--gris); }
</style>
