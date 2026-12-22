<script lang="ts">
  // « On me demande » : une bulle par question, plus grosse quand elle revient souvent.
  import { QUESTIONS } from '../contenu/questions.ts';
  import type { QuestionId } from '../modele.ts';

  let { total, choisie, onchoisir }: { total: Map<QuestionId, number>; choisie: QuestionId | null; onchoisir: (q: QuestionId) => void } = $props();

  // Places fixes (centre et rayon maximal), de la question la plus posée à la moins posée.
  const PLACES = [[124, 105, 92], [298, 93, 76], [256, 253, 66], [124, 275, 58], [351, 203, 40], [44, 229, 40]];
  const rangees = $derived([...QUESTIONS].sort((a, b) => (total.get(b.id) ?? 0) - (total.get(a.id) ?? 0)));
  const max = $derived(Math.max(1, ...total.values()));
  const rayon = (i: number, n: number) => Math.round(36 + Math.max(0, PLACES[i][2] - 36) * Math.sqrt(n / max));
</script>

<div class="dessin">
  {#each rangees as q, i (q.id)}
    {@const n = total.get(q.id) ?? 0}
    {@const r = rayon(i, n)}
    <button type="button" class="pose bulle" class:tete={i === 0 && n > 0} aria-pressed={choisie === q.id} aria-label={`${q.court} : ${n}`} onclick={() => onchoisir(q.id)}
      style:left={`${(PLACES[i][0] / 392) * 100}%`} style:top={`${(PLACES[i][1] / 340) * 100}%`} style:width={`${(2 * r / 392) * 100}%`}>
      <span class="n" style:font-size={`${Math.round(18 + r * 0.4)}px`}>{n}</span><span class="court">{q.court}</span>
    </button>
  {/each}
</div>

<style>
  .dessin { aspect-ratio: 392 / 340; }
  .bulle { aspect-ratio: 1; border-radius: 50%; background: var(--carte-papier); border: 1px solid var(--trait); display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .bulle.tete { background: var(--encre); color: var(--papier); border-color: var(--encre); }
  .bulle.tete::after { content: ''; position: absolute; right: 9%; top: 9%; width: 14px; height: 14px; border-radius: 50%; background: var(--rouge); border: 2px solid var(--papier); }
  .bulle[aria-pressed='true'] { border: 3px solid var(--gris); }
  .n { font-family: var(--serif); line-height: 1; }
  .court { font-size: 12px; font-weight: 600; margin-top: 3px; }
</style>
