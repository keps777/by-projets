<script lang="ts">
  // Le passage de la Parole, lu dans les Bibles intégrées (version retenue pour la lecture).
  import { VERSIONS, chargerLivre, positionRetenue, referenceTexte } from '../../../data/actions/bible.ts';
  import { lirePassage, versetsDe } from '../../disciple/passage.ts';

  let { passage }: { passage: string } = $props();
  const p = $derived(lirePassage(passage));
  const version = positionRetenue().v;
  const court = VERSIONS.find((v) => v.id === version)?.court ?? version;
</script>

{#if p}
  {#await chargerLivre(version, p.livre)}
    <p class="discret">{passage}…</p>
  {:then livre}
    {@const versets = versetsDe(livre, p)}
    <p class="ecriture">{#each versets as v (v.n)}<sup>{v.n}</sup>{v.texte} {/each}</p>
    <p class="discret">{referenceTexte(p.livre, p.chapitre, p.de === null ? [] : versets.map((v) => v.n), version)} · {court}</p>
  {:catch}
    <p class="discret">{passage} : texte indisponible hors ligne pour l’instant.</p>
  {/await}
{:else if passage}
  <p class="ecriture">{passage}</p>
{/if}

<style>
  p { margin: 0 0 6px; }
  sup { font-size: 11px; margin-right: 3px; color: var(--gris); }
</style>
