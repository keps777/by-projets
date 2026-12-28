<script lang="ts">
  // Fixer (ou corriger) un objectif de temps : il devient un sous-projet de Luther Life.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import type { PeriodeCible } from '@core/types.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { archiverObjectif, creerObjectif, modifierObjectif, nomPropose, objectifs } from '../objectifs-ll.svelte.ts';
  import { duree } from '../logique.ts';

  /** `id` : « nouveau », l'identifiant d'un objectif, ou null (fermée). */
  let { id, fermer }: { id: string | null; fermer: () => void } = $props();
  const PERIODES: { id: PeriodeCible; nom: string; choix: number[] }[] = [
    { id: 'jour', nom: 'Par jour', choix: [15, 30, 60, 120] },
    { id: 'semaine', nom: 'Par semaine', choix: [180, 300, 420, 600] },
    { id: 'mois', nom: 'Par mois', choix: [600, 900, 1800, 3600] },
    { id: 'total', nom: 'Au total', choix: [1200, 2400, 6000, 12000] }
  ];
  let nom = $state(''), periode = $state<PeriodeCible>('jour'), heures = $state(''), minutes = $state(''), fin = $state(''), sur = $state(false);
  const deja = $derived(objectifs().find((o) => o.id === id));
  const cible = $derived(Math.max(0, Math.round((Number(heures.replace(',', '.')) || 0) * 3600 + (Number(minutes) || 0) * 60)));

  function poser(min: number) {
    heures = min >= 60 ? String(Math.floor(min / 60)) : '';
    minutes = min % 60 ? String(min % 60) : '';
  }

  $effect(() => {
    const voulu = id;
    if (!voulu) return;
    untrack(() => {
      const o = objectifs().find((x) => x.id === voulu);
      periode = o?.periode ?? 'jour';
      nom = o && o.cible && o.nom !== nomPropose(o.periode, o.cible) ? o.nom : '';
      poser(Math.round((o?.cible ?? 1800) / 60));
      fin = o?.fin ?? '';
      sur = false;
    });
  });

  function valider(e: Event) {
    e.preventDefault();
    if (cible <= 0) return;
    const voulu = { nom, periode, cible, fin: periode === 'total' && fin ? fin : null };
    if (deja) modifierObjectif(deja, voulu); else creerObjectif(voulu);
    fermer();
  }
</script>

<Volet ouvert={!!id} onfermer={fermer} label={id === 'nouveau' ? 'Nouvel objectif' : 'Modifier l’objectif'}>
  <form onsubmit={valider}>
    <h2 class="serif-titre">{id === 'nouveau' ? 'Nouvel objectif' : 'L’objectif'}</h2>
    <div class="puces" role="group" aria-label="Période">
      {#each PERIODES as p (p.id)}<button type="button" class="puce" aria-pressed={periode === p.id} onclick={() => { periode = p.id; if (!deja) poser(p.choix[1]); }}>{p.nom}</button>{/each}
    </div>
    <div class="duree">
      <label><input aria-label="Heures" inputmode="decimal" placeholder="0" bind:value={heures} /><span>h</span></label>
      <label><input aria-label="Minutes" inputmode="numeric" placeholder="0" bind:value={minutes} /><span>min</span></label>
    </div>
    <div class="puces centre-puces" role="group" aria-label="Durées proposées">
      {#each PERIODES.find((p) => p.id === periode)!.choix as c (c)}<button type="button" class="puce" aria-pressed={cible === c * 60} onclick={() => poser(c)}>{duree(c * 60)}</button>{/each}
    </div>
    {#if periode === 'total'}<label class="petit">Avant le (facultatif)<input class="champ" type="date" min={aujourdhui()} bind:value={fin} /></label>{/if}
    <input class="ligne-ecrite" aria-label="Son nom" placeholder={cible ? nomPropose(periode, cible) : 'Son nom…'} enterkeyhint="done" bind:value={nom} />
    <button type="submit" class="noir" disabled={cible <= 0}>{id === 'nouveau' ? 'Me le fixer' : 'Enregistrer'}</button>
    <p class="petit centre">Il apparaît aussi dans Luther Life, sur le projet de la prière seule.</p>
    {#if deja}
      <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } archiverObjectif(deja.id); fermer(); }}>{sur ? 'Toucher encore pour archiver' : 'Archiver (le temps prié reste)'}</button>
    {/if}
  </form>
</Volet>

<style>
  form { display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-size: 30px; }
  .duree { display: flex; justify-content: center; gap: 22px; }
  .duree label { display: flex; align-items: baseline; gap: 6px; }
  .duree input { width: 96px; border: 0; border-bottom: 1px solid var(--trait); background: none; color: var(--encre); text-align: center; font-family: var(--serif); font-size: 48px; line-height: 1.2; padding: 0; }
  .duree span { color: var(--gris); }
  .centre-puces { justify-content: center; }
  label .champ { margin-top: 4px; }
  p { margin: 0; }
</style>
