<script lang="ts">
  // Le texte d'un verset avec ses surlignages (Bible et RDQD) : couleur du verset entier, mots par-dessus.
  import { segments } from '../noyau/marquage.ts';
  import { hexDe } from '../surlignages.ts';

  let { texte, k = null, mots = [], ailleurs = null }: { texte: string; k?: string | null; mots?: { d: number; f: number; k: string }[]; ailleurs?: string | null } = $props();
  const morceaux = $derived(segments(texte, mots));
</script>

<span class="tm" class:plein={!!k} style:--s={hexDe(k)}>{#each morceaux as m (m.d)}{#if m.k}<mark data-couleur={m.k} style:--s={hexDe(m.k)}>{m.t}</mark>{:else}{m.t}{/if}{/each}</span>{#if ailleurs && !mots.length}<i class="ailleurs" style:background={hexDe(ailleurs)} title="Des mots sont surlignés dans une autre version"></i>{/if}

<style>
  .tm.plein, mark { background: color-mix(in srgb, var(--s) 34%, transparent); color: inherit; text-decoration: underline; text-decoration-color: var(--s); text-decoration-thickness: 2px; text-underline-offset: 0.22em; -webkit-box-decoration-break: clone; box-decoration-break: clone; border-radius: 3px; }
  mark { background: color-mix(in srgb, var(--s) 52%, transparent); }
  .ailleurs { display: inline-block; width: 8px; height: 8px; border-radius: 4px; margin-left: 5px; vertical-align: 0.15em; }
</style>
