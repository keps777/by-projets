<script lang="ts">
  // Surligner des mots : toucher le premier mot, puis le dernier, puis la couleur.
  import Volet from '../../../ui/Volet.svelte';
  import TexteMarque from './TexteMarque.svelte';
  import { jetons } from '../noyau/marquage.ts';
  import { COULEURS, nomCouleur } from '../surlignages.ts';
  import type { Ligne } from '../noyau/vue-chapitre.ts';

  let { ouvert, titre, choix, deja, couleur, noms, onsurligner, onfermer }: {
    ouvert: boolean; titre: string; /** Le verset, dans une ou deux versions. */ choix: Ligne[];
    deja: (l: Ligne) => { d: number; f: number; k: string }[]; couleur: string; noms: Record<string, string>;
    onsurligner: (l: Ligne, d: number, f: number, k: string | null) => void; onfermer: () => void;
  } = $props();

  let rang = $state(0);
  let premier = $state<number | null>(null);
  let dernier = $state<number | null>(null);
  $effect(() => { if (ouvert) { rang = 0; premier = null; dernier = null; } });
  const ligne = $derived(choix[Math.min(rang, choix.length - 1)]);
  const mots = $derived(ligne ? jetons(ligne.texte) : []);
  const de = $derived(premier === null ? null : Math.min(premier, dernier ?? premier));
  const a = $derived(premier === null ? null : Math.max(premier, dernier ?? premier));
  function toucher(i: number) {
    if (premier === null || dernier !== null) { premier = i; dernier = null; }
    else dernier = i;
  }
  function appliquer(k: string | null) {
    if (ligne && de !== null && a !== null) onsurligner(ligne, mots[de].d, mots[a].f, k);
  }
</script>

<Volet {ouvert} {onfermer} label="Surligner des mots">
  <h2>{titre}</h2>
  {#if choix.length > 1}
    <div class="puces">{#each choix as c, i (c.cle)}<button type="button" class="puce" aria-pressed={rang === i} onclick={() => { rang = i; premier = null; dernier = null; }}>{c.version === 'lsg' ? 'Louis Segond' : 'Darby'}</button>{/each}</div>
  {/if}
  {#if ligne}
    <p class="apercu"><TexteMarque texte={ligne.texte} mots={deja(ligne)} /></p>
    <p class="discret">{premier === null ? 'Touche le premier mot.' : dernier === null ? 'Touche le dernier mot, ou choisis la couleur.' : 'Choisis la couleur.'}</p>
    <div class="mots">
      {#each mots as m, i (m.d)}<button type="button" class:pris={de !== null && i >= de && i <= a!} aria-pressed={de !== null && i >= de && i <= a!} onclick={() => toucher(i)}>{m.t}</button>{/each}
    </div>
    <div class="bas">
      {#each COULEURS as c (c.id)}<button type="button" class="couleur" style:--s={c.hex} aria-pressed={couleur === c.id} aria-label={`Surligner les mots en ${nomCouleur(c.id, noms).toLowerCase()}`} disabled={premier === null} onclick={() => appliquer(c.id)}></button>{/each}
      <button type="button" class="rond" aria-label="Effacer le surlignage de ces mots" disabled={premier === null} onclick={() => appliquer(null)}>⌫</button>
    </div>
  {/if}
</Volet>

<style>
  .apercu { font-family: var(--serif); font-size: 20px; line-height: 1.6; }
  .mots { display: flex; flex-wrap: wrap; gap: 8px 6px; }
  .mots button { min-height: 44px; min-width: 40px; padding: 0 10px; border-radius: 10px; border: 1px solid var(--r-bord); background: var(--r-touche); color: var(--encre); font-family: var(--serif); font-size: 19px; }
  .mots button.pris { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .bas { position: sticky; bottom: calc(-22px - var(--bas-sûr)); display: flex; align-items: center; justify-content: space-between; gap: 6px; margin: 0 -18px calc(-22px - var(--bas-sûr)); padding: 12px 18px calc(16px + var(--bas-sûr)); background: var(--feuille); border-top: 1px solid var(--trait); }
  .bas :disabled { opacity: 0.3; }
</style>
