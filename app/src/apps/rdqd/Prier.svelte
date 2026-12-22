<script lang="ts">
  import { ajuste } from './ajuste.ts';
  import { enCours } from './etat.svelte.ts';
  import { aPrier, type Brouillon } from './modele.ts';
  import { LIVRES } from '@core/bible.ts';

  let { b }: { b: Brouillon } = $props();
  const vus = $derived(aPrier(b.blocs));
  const basculer = (id: string) => enCours.changer({ pries: b.pries.includes(id) ? b.pries.filter((x) => x !== id) : [...b.pries, id] });
</script>

<h2>Prie ce que tu viens de voir.</h2>
{#if vus.length}
  <p class="discret">Réponds-Lui. Touche un point quand tu l’as prié.</p>
  <div class="filets vus">
    {#each vus as { point, ref } (point.id)}
      {@const prie = b.pries.includes(point.id)}
      <button type="button" class="vu" class:prie aria-pressed={prie} onclick={() => basculer(point.id)}>
        <span class="rubrique">{ref}{point.cle ? ' · ★' : ''}{prie ? ' · prié ✓' : ''}</span>
        <span class="t">{point.t}</span>
      </button>
    {/each}
  </div>
{:else}
  <p class="discret">Réponds-Lui sur ce que tu as lu à {LIVRES[b.lecture.l].nom} {b.lecture.c}.</p>
{/if}
<label class="rubrique" for="rdqd-priere">Ta prière, si tu veux l’écrire</label>
<textarea id="rdqd-priere" class="champ" rows="4" value={b.priere} use:ajuste={b.priere} placeholder="Père…" oninput={(e) => enCours.changer({ priere: e.currentTarget.value })}></textarea>

<style>
  h2 { font-size: 26px; line-height: 1.2; margin-bottom: 8px; }
  .vus { margin: 14px 0 22px; border-top: 1px solid var(--encre); border-bottom: 1px solid var(--trait); }
  .vu { display: flex; flex-direction: column; gap: 4px; width: 100%; text-align: left; background: none; border: 0; padding: 14px 0; color: var(--encre); min-height: 52px; }
  .t { font-family: var(--serif); font-size: 19px; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
  .vu.prie .t { color: var(--gris); }
  label { display: block; margin: 18px 0 8px; }
</style>
