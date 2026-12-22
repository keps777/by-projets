<script lang="ts">
  // Un jour où être là, et ce que je compte y faire.
  import { untrack } from 'svelte';
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import type { Date_ } from '../modele.ts';
  import { paques, prochaine } from '../logique.ts';
  import { ecrireDate, proches, retirerDate } from '../magasin.ts';

  let { date, onfermer }: { date: Date_ | 'nouveau' | null; onfermer: () => void } = $props();
  let titre = $state(''), qui = $state(''), jour = $state(''), annuel = $state(true), geste = $state('');
  let sur = $state(false);
  const existant = $derived(date && date !== 'nouveau' ? date : null);
  $effect(() => {
    if (!date) return;
    untrack(() => { titre = existant?.titre ?? ''; qui = existant?.proche ?? ''; jour = existant?.jour ?? ''; annuel = existant?.annuel ?? true; geste = existant?.geste ?? ''; sur = false; });
  });

  function proposer(nom: 'Anniversaire' | 'Noël' | 'Pâques') {
    titre = nom;
    const a = Number(aujourdhui().slice(0, 4));
    annuel = nom !== 'Pâques';
    if (nom === 'Noël') jour = prochaine({ id: '', titre: '', proche: '', jour: `${a}-12-25`, annuel: true, geste: '' }, aujourdhui())!;
    if (nom === 'Pâques') jour = paques(a) >= aujourdhui() ? paques(a) : paques(a + 1);
  }
  function garder(e: Event) {
    e.preventDefault();
    if (!titre.trim() || !jour) return;
    ecrireDate({ id: existant?.id ?? nouvelId(), titre: titre.trim(), proche: qui, jour, annuel, geste: geste.trim() });
    onfermer();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    if (existant) retirerDate(existant.id);
    onfermer();
  }
</script>

<Volet ouvert={!!date} {onfermer} label="Une date">
  <form class="form" onsubmit={garder}>
    <h2>{existant ? 'Cette date' : 'Une date'}</h2>
    {#if !existant}
      <div class="puces">{#each ['Anniversaire', 'Noël', 'Pâques'] as const as n (n)}<button type="button" class="puce" aria-pressed={titre === n} onclick={() => proposer(n)}>{n}</button>{/each}</div>
    {/if}
    <label>Quoi<input class="champ" bind:value={titre} autocomplete="off" /></label>
    <label>Quel jour<input class="champ" type="date" bind:value={jour} /></label>
    <label class="case"><input type="checkbox" bind:checked={annuel} />Revient chaque année</label>
    <label>Avec qui (facultatif)<select class="champ" bind:value={qui}><option value="">La famille</option>{#each proches() as p (p.id)}<option value={p.id}>{p.nom}</option>{/each}</select></label>
    <label>Ce que je compte faire<input class="champ" bind:value={geste} placeholder="Apporter le dessert, écrire une carte…" autocomplete="off" /></label>
    <button type="submit" class="valider" disabled={!titre.trim() || !jour}>Enregistrer</button>
    {#if existant}<button type="button" class="lien gris" onclick={effacer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>{/if}
  </form>
</Volet>
