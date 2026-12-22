<script lang="ts">
  // Le bilan : ce que j'ai dit, entendu, décidé ; puis le temps est noté au point PA.
  import { untrack } from 'svelte';
  import Nu from '../../composants/Nu.svelte';
  import { routeur } from '../../../../routeur.svelte.ts';
  import { etatChrono, jourPriere, secondesChrono } from '../../magasin.svelte.ts';
  import { secondesDe } from '../../annee.ts';
  import { point } from '../../dessins.ts';
  import { pluriel } from '../../logique.ts';
  import { NOMS_MOMENTS } from '../../modele.ts';
  import { secondesParMoment } from '../../seance.ts';
  import { abandonner, changer, enregistrer, relancer, ui } from '../../etat.svelte.ts';

  const p = $derived(ui.priere!);
  const passe = $derived(secondesParMoment(p, Date.now()));
  // Sans chrono (déjà noté depuis l'onglet Jour), on garde les moments sans noter le temps une seconde fois.
  const chrono = untrack(() => etatChrono() !== 'repos');
  const brut = untrack(() => (chrono ? secondesChrono() : Object.values(secondesParMoment(ui.priere!, Date.now())).reduce((a, b) => a + b, 0)));
  let minutes = $state(String(Math.max(1, Math.round(brut / 60))));
  let corrige = $state(false), sur = $state(false);
  const total = $derived(corrige ? secondesDe(minutes) : Math.max(brut, 60));
  const bilan = $derived([pluriel(p.mercis.length, 'merci'), p.portes.length ? pluriel(p.portes.length, 'demande') + (p.portes.length > 1 ? ' portées' : ' portée') : ''].filter(Boolean).join(' · '));

  const arc = (i: number) => {
    const n = p.moments.length, pas = 360 / n, jeu = n > 1 ? 3 : 0.1;
    const [x0, y0] = point(100, 90, -90 + i * pas + jeu), [x1, y1] = point(100, 90, -90 + (i + 1) * pas - jeu);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A90 90 0 ${n > 1 ? 0 : 1} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };

  function noter() {
    const jour = jourPriere();
    if (enregistrer(total)) routeur.aller(`/priere/psaumes/${jour}?fin=${total}`, true);
  }
</script>

{#snippet pied()}
  <button type="button" class="noir" disabled={total <= 0} onclick={noter}>{chrono ? `Enregistrer ${Math.round(total / 60)} min` : 'Terminer'}</button>
{/snippet}

<Nu {pied}>
  <div class="cercle">
    <svg viewBox="0 0 200 200" role="img" aria-label="Les moments priés">
      {#each p.moments as m, i (m)}<path d={arc(i)} fill="none" stroke={passe[m] ? 'var(--encre)' : 'var(--trait)'} stroke-width="7"><title>{NOMS_MOMENTS[m]}</title></path>{/each}
    </svg>
    <label><input aria-label="Minutes" inputmode="numeric" disabled={!chrono} bind:value={minutes} oninput={() => (corrige = true)} /><span>minutes</span></label>
  </div>
  <h1>Amen.</h1>
  {#if brut >= 4 * 3600}<p class="petit centre">Le chrono est peut-être resté lancé. Corrige les minutes si besoin.</p>{/if}
  <div class="bloc"><span class="rubrique">J’ai dit</span><p class="serif">{bilan}</p></div>
  <label class="bloc"><span class="rubrique">J’ai entendu</span><input class="ligne-ecrite" placeholder="Ce qu’Il m’a montré" value={p.entendu} oninput={(e) => changer({ entendu: e.currentTarget.value })} /></label>
  <label class="bloc"><span class="rubrique">Je vais obéir</span><input class="ligne-ecrite" placeholder="Une seule chose" value={p.obeir} oninput={(e) => changer({ obeir: e.currentTarget.value })} /></label>
  <div class="liens pousse">
    <button type="button" class="lien" onclick={relancer}>Reprendre</button>
    <button type="button" class="lien gris" onclick={() => { if (sur) abandonner(); else sur = true; }}>{sur ? 'Toucher encore pour effacer ce temps' : 'Ne pas enregistrer'}</button>
  </div>
</Nu>

<style>
  .cercle { position: relative; width: 200px; margin: 0 auto; flex: none; }
  svg { display: block; width: 100%; }
  .cercle label { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .cercle input { width: 130px; border: 0; background: none; text-align: center; color: var(--encre); font-family: var(--serif); font-size: 54px; line-height: 1; padding: 0; }
  .cercle span { font-size: 13px; color: var(--gris); }
  h1 { margin: 14px 0 0; text-align: center; font-size: 52px; line-height: 1; }
  .bloc { display: block; margin-top: 18px; flex: none; }
  .bloc .serif { margin: 8px 0 0; font-size: 21px; }
  .liens { display: flex; justify-content: center; gap: 30px; padding-top: 14px; }
  .liens .lien { text-decoration: none; font-size: 14px; }
</style>
