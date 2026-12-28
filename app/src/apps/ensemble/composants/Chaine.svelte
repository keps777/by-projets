<script lang="ts">
  // Une chaîne de prière : une case par heure, qui la prend, priée ou non.
  import Volet from '../../../ui/Volet.svelte';
  import { ecrireProjet, personnes } from '../magasin.svelte.ts';
  import { creneaux, jourEnLettres, MOI, type Creneau } from '../projets.ts';
  import type { ProjetChaine } from '../modele.ts';

  let { p }: { p: ProjetChaine } = $props();
  const cases = $derived(creneaux(p));
  const prises = $derived(cases.filter((c) => c.qui).length);
  const noms = $derived([MOI, ...personnes().map((x) => x.nom)]);
  let choisi = $state<number | null>(null), qui = $state('');
  const courant = $derived(choisi === null ? null : cases[choisi]);

  const ouvrir = (c: Creneau) => { choisi = c.i; qui = c.qui; };
  function poser(valeur: { qui: string; priee: boolean } | null) {
    if (choisi === null) return;
    const { [choisi]: _, ...reste } = p.prises;
    ecrireProjet({ ...p, prises: valeur ? { ...reste, [choisi]: valeur } : reste });
    choisi = null;
  }
  function prendre(e: Event) { e.preventDefault(); if (qui.trim()) poser({ qui: qui.trim(), priee: courant?.priee ?? false }); }
</script>

<div class="compte"><strong>{prises}</strong><span>heures prises sur {p.heures}</span></div>
{#each cases as c (c.i)}
  {#if c.i === 0 || c.heure === 0}<h2 class="rubrique">{jourEnLettres(c.jour)}</h2>{/if}
  <button type="button" class="heure" class:prise={!!c.qui} onclick={() => ouvrir(c)} aria-label="{c.heure} h, {c.qui || 'libre'}{c.priee ? ', priée' : ''}">
    <b>{c.heure} h</b><span>{c.qui || 'libre'}</span><i aria-hidden="true">{c.priee ? '✓' : ''}</i>
  </button>
{/each}

<Volet ouvert={choisi !== null} onfermer={() => (choisi = null)} label="Cette heure">
  {#if courant}
    <form class="forme" onsubmit={prendre}>
      <h2 class="serif-titre">{courant.heure} h</h2>
      <div class="puces">{#each noms as n, i (i)}<button type="button" class="puce" aria-pressed={qui === n} onclick={() => (qui = n)}>{n}</button>{/each}</div>
      <input class="champ" aria-label="Qui prend cette heure" placeholder="Ou un autre prénom" maxlength="40" bind:value={qui} />
      <button type="submit" class="noir" disabled={!qui.trim()}>Prendre cette heure</button>
      {#if courant.qui}
        <button type="button" class="second" onclick={() => poser({ qui: courant!.qui, priee: !courant!.priee })}>{courant.priee ? 'Pas encore priée' : 'Heure priée'}</button>
        <button type="button" class="lien gris" onclick={() => poser(null)}>Libérer l’heure</button>
      {/if}
    </form>
  {/if}
</Volet>

<style>
  .compte { display: flex; align-items: baseline; gap: 10px; margin: -6px 0 6px; flex: none; }
  .compte strong { font-family: var(--serif); font-weight: 500; font-size: 72px; line-height: 0.95; }
  .compte span { font-size: 16px; color: var(--gris); }
  h2.rubrique { margin: 14px 0 6px; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; flex: none; }
  .heure { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 48px; flex: none; margin-bottom: 6px; padding: 6px 16px; border: 1px dashed var(--moyen); border-radius: 14px; background: none; color: var(--gris); text-align: left; }
  .prise { border: 1px solid var(--trait); background: var(--carte-papier); color: var(--encre); }
  b { width: 42px; flex: none; font-variant-numeric: tabular-nums; }
  span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  i { font-style: normal; font-weight: 700; }
</style>
