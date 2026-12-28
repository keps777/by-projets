<script lang="ts">
  // La barre du bas quand on a choisi des versets ou des mots : la dernière couleur en un toucher, puis le reste.
  import Signe from '../../commun/Signe.svelte';
  import { COULEURS, hexDe, nomCouleur } from '../surlignages.ts';

  let { titre, couleur, noms, marque, mots, onsurligner, onmots, onnote, oncopier, onpartager, onmediter, onfermer }: {
    titre: string; couleur: string; noms: Record<string, string>; /** La sélection porte déjà un surlignage. */ marque: boolean; /** Des mots sont choisis (pas des versets entiers). */ mots: boolean;
    onsurligner: (k: string | null) => void; onmots: (() => void) | null; onnote: (() => void) | null; oncopier: () => void; onpartager: () => void;
    onmediter: (() => void) | null; onfermer: () => void;
  } = $props();
</script>

<div class="selection" role="toolbar" aria-label={`Actions sur ${titre}`}>
  <div class="tete"><b>{titre}</b><button type="button" class="fermer" aria-label="Annuler la sélection" onclick={onfermer}>✕</button></div>
  <div class="couleurs">
    <button type="button" class="dernier" style:--s={hexDe(couleur)} aria-label={`Surligner en ${nomCouleur(couleur, noms).toLowerCase()}`} onpointerdown={(e) => e.preventDefault()} onclick={() => onsurligner(couleur)}><i></i>Surligner</button>
    {#each COULEURS.filter((c) => c.id !== couleur) as c (c.id)}
      <button type="button" class="couleur" style:--s={c.hex} aria-label={`Surligner en ${nomCouleur(c.id, noms).toLowerCase()}`} title={nomCouleur(c.id, noms)} onpointerdown={(e) => e.preventDefault()} onclick={() => onsurligner(c.id)}></button>
    {/each}
    <button type="button" class="gomme" aria-label="Retirer le surlignage" disabled={!marque} onpointerdown={(e) => e.preventDefault()} onclick={() => onsurligner(null)}>⌫</button>
  </div>
  <div class="gestes">
    {#if onmots && !mots}<button type="button" onclick={onmots}><Signe nom="ciseaux" taille={20} />Mots</button>{/if}
    {#if onnote}<button type="button" onclick={onnote}><Signe nom="plume" taille={20} />Note</button>{/if}
    <button type="button" onclick={oncopier}><Signe nom="feuille" taille={20} />Copier</button>
    <button type="button" onclick={onpartager}><Signe nom="avion" taille={20} />Partager</button>
    {#if onmediter}<button type="button" aria-label="Méditer dans RDQD" onclick={onmediter}><Signe nom="bulle" taille={20} />Méditer</button>{/if}
  </div>
</div>

<style>
  .selection { position: fixed; left: 0; right: 0; bottom: 0; max-width: 480px; margin: 0 auto; z-index: 20; display: flex; flex-direction: column; gap: 12px; padding: 12px 14px calc(var(--bas-sûr) + 14px); background: var(--r-carte); border-top: 1px solid var(--r-bord); border-radius: 24px 24px 0 0; box-shadow: 0 -6px 0 var(--r-tranche); }
  .tete { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  b { font-family: var(--serif); font-size: 19px; font-weight: 500; min-width: 0; overflow-wrap: anywhere; }
  .fermer { flex: none; width: 44px; height: 44px; margin: -8px -6px -8px 0; background: none; border: 0; color: var(--gris); font-size: 18px; }
  .couleurs { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .dernier { flex: 1; min-width: 0; min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 8px; border-radius: 14px; border: 1px solid var(--encre); background: var(--encre); color: var(--papier); font-size: 14px; font-weight: 700; }
  .dernier i { flex: none; width: 18px; height: 18px; border-radius: 9px; background: var(--s); }
  .couleurs .couleur { flex: 0 1 40px; min-width: 34px; width: 40px; height: 40px; }
  .gomme { flex: none; width: 40px; height: 40px; border-radius: 20px; border: 1px solid var(--r-bord); background: none; color: var(--encre); font-size: 17px; }
  .gomme:disabled { opacity: 0.3; }
  .gestes { display: flex; gap: 8px; }
  .gestes button { flex: 1; min-width: 0; min-height: 58px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 4px 2px; border-radius: 14px; border: 1px solid var(--r-bord); background: var(--r-touche); box-shadow: 0 4px 0 var(--r-tranche); color: var(--encre); font-size: 11px; font-weight: 600; }
</style>
