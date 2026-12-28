<script lang="ts">
  // L'objectif : une deuxième assemblée. Trois choses à réunir (spec §43).
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { multiplier } from '../depot.ts';
  import { jalons } from '../logique.ts';
  import { ETAPES, type Multiplication, type Personne } from '../modele.ts';
  import { jourMots } from '../textes.ts';
  import Supprimer from './Supprimer.svelte';

  let { m, personnes }: { m: Multiplication; personnes: Personne[] } = $props();
  const faits = $derived(jalons(m, personnes));
  const n = $derived(faits.filter(Boolean).length);
  const candidats = $derived([...personnes].sort((a, b) => Number(b.etape === 'anime') - Number(a.etape === 'anime')));
</script>

<section aria-label="Une deuxième assemblée">
  <h2 class="rubrique a-etiq">Une deuxième assemblée</h2>
  {#if m.neeLe}
    <div class="epaisse inverse">
      <span class="rubrique">Elle est née</span>
      <p class="grand">Le {jourMots(m.neeLe)}</p>
    </div>
    <Supprimer texte="Ce n’est pas encore fait" confirmer="Toucher encore pour annuler" onconfirme={() => multiplier({ neeLe: null })} />
  {:else}
    <div class="forme">
      <p class="compte"><strong>{n} sur 3</strong> pour la faire naître</p>
      <div class="segments" aria-hidden="true">{#each faits as f, i (i)}<span class:fait={f}></span>{/each}</div>
      <label>Qui l’animera ?
        <select class="champ" value={m.animateur} onchange={(e) => multiplier({ animateur: e.currentTarget.value })}>
          <option value="">{personnes.length ? 'À trouver' : 'Ajoute d’abord quelqu’un'}</option>
          {#each candidats as p (p.id)}<option value={p.id}>{p.prenom} · {ETAPES[p.etape]}</option>{/each}
        </select>
      </label>
      <div class="deux">
        <label>Où ?<input class="champ" value={m.lieu} maxlength="40" placeholder="Chez qui" onchange={(e) => multiplier({ lieu: e.currentTarget.value.trim() })} /></label>
        <label>Pour quand ?<input type="date" class="champ" value={m.date} onchange={(e) => multiplier({ date: e.currentTarget.value })} /></label>
      </div>
      {#if n === 3}<button type="button" class="valider" onclick={() => multiplier({ neeLe: aujourdhui() })}>La deuxième assemblée est née</button>{/if}
    </div>
  {/if}
</section>

<style>
  .compte { margin: 0; font-size: 15px; }
  .segments { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: -6px; }
  .segments span { height: 10px; border-radius: 5px; background: var(--cadre); }
  .segments span.fait { background: var(--encre); }
  .grand { margin: 6px 0 0; font-family: var(--serif); font-size: 26px; }
</style>
