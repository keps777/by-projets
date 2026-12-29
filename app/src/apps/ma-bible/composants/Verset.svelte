<script lang="ts">
  // Un verset à lire : son numéro, son texte avec les surlignages, la marque d'une note.
  import TexteMarque from './TexteMarque.svelte';
  import type { Ligne } from '../noyau/vue-chapitre.ts';
  import type { Marque } from '../surlignages.ts';

  let { ligne, marque, pris, etiquette = '', second = false, enLigne = false, ontoucher }: {
    ligne: Ligne; marque: Marque; pris: boolean; etiquette?: string; second?: boolean; /** Dans le fil d'un paragraphe. */ enLigne?: boolean; ontoucher: () => void;
  } = $props();
  const id = $derived(`t-${ligne.cle.replace('.', '-')}`);
</script>

{#if etiquette}<span class="etiquette" class:second>{etiquette}</span>{/if}
<svelte:element this={enLigne ? 'span' : 'div'} class="vs" class:second role="button" tabindex="0" aria-pressed={pris} aria-label={`Verset ${ligne.numero}${second ? ', Darby' : ''}`} aria-describedby={id}
  onclick={ontoucher} onkeydown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ontoucher(); } }}>
  <sup>{ligne.numero}</sup><span {id} class="t" data-mots={ligne.cle}><TexteMarque texte={ligne.texte} k={marque.k} mots={marque.mots} ailleurs={marque.ailleurs} /></span>{#if marque.notes.length && !second}<span class="note" title="Note">✎</span>{/if}
</svelte:element>
{#if marque.notes.length && !second && !enLigne}<p class="texte-note">{marque.notes.join(' ')}</p>{/if}

<style>
  .vs { cursor: pointer; -webkit-user-select: text; user-select: text; overflow-wrap: break-word; }
  .vs.second { color: var(--gris); }
  sup { font-family: var(--sans); font-size: 0.55em; font-weight: 700; color: var(--gris); margin-right: 0.35em; -webkit-user-select: none; user-select: none; }
  .note { margin-left: 6px; font-size: 0.7em; color: var(--gris); }
  .etiquette { display: block; font-family: var(--sans); font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--gris); line-height: 1.6; }
  .etiquette.second { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--trait); }
  .texte-note { margin: 2px 0 4px; padding-left: 10px; border-left: 2px solid var(--trait); font-family: var(--sans); font-size: 14px; line-height: 1.45; color: var(--gris); white-space: pre-wrap; }
</style>
