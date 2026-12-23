<script lang="ts">
  // Un passage, lu dans les textes intégrés à l'application (spec §19).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { chargerLivre, positionRetenue, VERSIONS } from '../../../data/actions/bible.ts';
  import { extraire, PASSAGES } from '../passages.ts';

  let { id }: { id: string } = $props();

  const p = $derived(PASSAGES[Number(id)]);
  const francaises = VERSIONS.filter((v) => v.id !== 'kjv');
  let version = $state((() => { const v = positionRetenue().v; return v === 'kjv' ? 'darby' : v; })());
  let chapitres = $state<string[][] | null>(null);
  let erreur = $state(false);
  $effect(() => {
    const v = version, livre = p?.livre;
    if (livre === undefined) return;
    chapitres = null; erreur = false;
    let actuel = true;
    chargerLivre(v, livre).then((c) => { if (actuel) chapitres = c; }).catch(() => { if (actuel) erreur = true; });
    return () => { actuel = false; };
  });
  const versets = $derived(chapitres && p ? extraire(chapitres, p) : []);
</script>

<Coque titre={p?.titre ?? 'Passage introuvable'} surtitre={p?.ref ?? ''} retour="/jeuner/lire"
  action={p ? { label: 'Écrire ce que j’ai reçu', onclick: () => routeur.aller('/jeuner/ecrire?genre=recu') } : null}>
  {#if p}
    <div class="choix deux" role="group" aria-label="Version">
      {#each francaises as v (v.id)}<button type="button" aria-pressed={version === v.id} onclick={() => (version = v.id)}>{v.nom}</button>{/each}
    </div>
    {#if erreur}<p class="discret">Le texte n’est pas encore sur ce téléphone. Ouvre-le une fois avec le réseau.</p>
    {:else if !chapitres}<p class="discret">Un instant…</p>
    {:else}
      <p class="texte">{#each versets as v (v.n)}<span><sup>{v.n}</sup>{v.texte} </span>{/each}</p>
    {/if}
  {/if}
</Coque>

<style>
  .texte { font-family: var(--serif); font-size: 21px; line-height: 1.65; margin: 18px 0 0; }
  sup { font-family: var(--sans); font-size: 11px; color: var(--gris); margin-right: 4px; }
</style>
