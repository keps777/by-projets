<script lang="ts">
  // Nouveau projet (ou correction) : un nom, une durée, un mode.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { nouvelId } from '@core/ids.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { choixThemes, ecrireProjet, projets, retirerProjet } from '../magasin.svelte.ts';
  import { NOMS_MODES } from '../contenu.ts';
  import { DUREES_PROJET, MODES, type Mode } from '../modele.ts';

  /** `id` : « nouveau », l'identifiant d'un projet, ou null (fermée). */
  let { id, fermer, fait }: { id: string | null; fermer: () => void; fait?: (id: string) => void } = $props();
  let nom = $state(''), jours = $state(21), mode = $state<Mode>('merci'), sur = $state(false);
  const propose = $derived(`${jours} jours ${{ merci: 'de merci', louange: 'de louange', demandes: 'de demandes', attente: 'd’attente' }[mode]}`);
  const deja = $derived(projets().find((p) => p.id === id));
  // Pas de défi sur un thème retiré.
  const modes = $derived(MODES.filter((m) => !choixThemes().retires.includes(m)));

  $effect(() => {
    const cible = id;
    if (!cible) return;
    untrack(() => {
      const p = projets().find((x) => x.id === cible);
      nom = p?.nom ?? ''; jours = p?.jours ?? 21; mode = p?.mode ?? modes[0] ?? 'merci'; sur = false;
    });
  });

  function creer(e: Event) {
    e.preventDefault();
    const p = deja ? { ...deja, nom: nom.trim() || propose, jours, mode } : { id: nouvelId(), nom: nom.trim() || propose, jours, mode, cree: aujourdhui(), faits: [] };
    ecrireProjet(p);
    fait?.(p.id);
    fermer();
  }
</script>

<Volet ouvert={!!id} onfermer={fermer} label={id === 'nouveau' ? 'Nouveau projet' : 'Modifier le projet'}>
  <form onsubmit={creer}>
    <h2 class="serif-titre">{id === 'nouveau' ? 'Nouveau projet' : 'Le projet'}</h2>
    <input class="ligne-ecrite" aria-label="Son nom" placeholder="Son nom…" enterkeyhint="done" bind:value={nom} />
    <div class="puces" role="group" aria-label="Durée">{#each DUREES_PROJET as d (d)}<button type="button" class="puce" aria-pressed={jours === d} onclick={() => (jours = d)}>{d} j</button>{/each}</div>
    <div class="points" class:serre={jours > 40} aria-hidden="true">{#each { length: jours } as _, i (i)}<i class:premier={i < (deja?.faits.length ?? 0)}></i>{/each}</div>
    <div class="puces" role="group" aria-label="Mode">{#each modes as m (m)}<button type="button" class="puce" aria-pressed={mode === m} onclick={() => (mode = m)}>{NOMS_MODES[m]}</button>{/each}</div>
    <button type="submit" class="noir">{id === 'nouveau' ? `Commencer ${jours} jours` : 'Enregistrer'}</button>
    {#if deja}
      <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } retirerProjet(deja.id); fermer(); }}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer ce projet'}</button>
    {/if}
  </form>
</Volet>

<style>
  form { display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-size: 30px; }
  .points { display: flex; flex-wrap: wrap; align-content: center; gap: 9px; min-height: 80px; }
  i { width: 22px; height: 22px; border-radius: 11px; border: 1px solid var(--moyen); box-sizing: border-box; }
  .serre { gap: 5px; }
  .serre i { width: 12px; height: 12px; border-radius: 6px; }
  .premier { background: var(--encre); border-color: var(--encre); }
</style>
