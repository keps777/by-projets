<script lang="ts">
  // Un projet « N jours » : le chemin, aujourd'hui, les signes.
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import Chemin from './Chemin.svelte';
  import Croix from './Croix.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ecrireProjet, personnes } from '../magasin.svelte.ts';
  import { basculerJour, jourCourant, jourBref } from '../projets.ts';
  import { initiale, liste } from '../logique.ts';
  import type { ProjetJours } from '../modele.ts';

  let { p }: { p: ProjetJours } = $props();
  const jour = $derived(aujourdhui());
  const fait = $derived(p.faits.includes(jour));
  const courant = $derived(jourCourant(p, jour));
  const fini = $derived(p.faits.length >= p.jours && !fait);
  const noms = $derived(p.avec.flatMap((id) => personnes().find((x) => x.id === id)?.nom ?? []));
  let signe = $state(false), texte = $state(''), qui = $state('');

  function noter(e: Event) {
    e.preventDefault();
    if (!texte.trim()) return;
    ecrireProjet({ ...p, signes: [{ id: nouvelId(), jour, n: courant, qui: qui.trim(), texte: texte.trim() }, ...p.signes] });
    signe = false; texte = ''; qui = '';
  }
</script>

<div class="compte"><strong>{p.faits.length}</strong><span>jours priés sur {p.jours}</span></div>
<Chemin jours={p.jours} faits={p.faits.length} {courant} {fait} />
<div class="pile">
  {#if !fini}
    <button type="button" class="carte rangee" aria-pressed={fait} onclick={() => ecrireProjet(basculerJour(p, jour))}>
      <i class="coche" aria-hidden="true">{fait ? '✓' : ''}</i>
      <span class="corps"><strong>{fait ? `Jour ${courant} prié` : 'J’ai prié aujourd’hui'}</strong>{#if noms.length || p.groupe}<span class="petit">Avec {p.groupe || liste(noms)}</span>{/if}</span>
      {#if noms.length}<span class="gens" aria-hidden="true">{#each noms.slice(0, 4) as n (n)}<b>{initiale(n)}</b>{/each}</span>{/if}
    </button>
  {/if}
  {#each p.signes as s (s.id)}
    <div class="carte rangee">
      <span class="corps"><span class="petit">Jour {s.n}{s.qui ? ` · ${s.qui}` : ''} · {jourBref(s.jour)}</span><span class="sf dit">« {s.texte} »</span></span>
      <Croix label="Retirer ce signe" faire={() => ecrireProjet({ ...p, signes: p.signes.filter((x) => x.id !== s.id) })} />
    </div>
  {/each}
  <button type="button" class="lien noter" onclick={() => (signe = true)}>+ Noter un signe</button>
</div>

<Volet ouvert={signe} onfermer={() => (signe = false)} label="Noter un signe">
  <form class="forme" onsubmit={noter}>
    <h2 class="serif-titre">Un signe</h2>
    <input class="ligne-ecrite" aria-label="Le signe" placeholder="Ce qui s’est passé…" maxlength="140" bind:value={texte} />
    <input class="champ" aria-label="Qui l’a vu" placeholder="Qui l’a vu (facultatif)" maxlength="40" bind:value={qui} />
    <span class="petit">N’écris rien de délicat.</span>
    <button type="submit" class="noir" disabled={!texte.trim()}>Garder</button>
  </form>
</Volet>

<style>
  .compte { display: flex; align-items: baseline; gap: 10px; margin: -6px 0 14px; flex: none; }
  .compte strong { font-family: var(--serif); font-weight: 500; font-size: 72px; line-height: 0.95; }
  .compte span { font-size: 16px; color: var(--gris); }
  .pile { margin-top: 18px; }
  .coche { width: 32px; height: 32px; flex: none; border-radius: 16px; border: 1.5px solid var(--encre); display: flex; align-items: center; justify-content: center; font-style: normal; }
  [aria-pressed='true'] .coche { background: var(--encre); color: var(--papier); }
  .gens { display: flex; }
  .gens b { width: 30px; height: 30px; border-radius: 15px; display: flex; align-items: center; justify-content: center; background: var(--cadre); border: 2px solid var(--carte-papier); font-family: var(--serif); font-weight: 500; font-size: 14px; }
  .gens b + b { margin-left: -9px; }
  .dit { font-size: 19px; overflow-wrap: anywhere; }
  .noter { align-self: center; }
</style>
