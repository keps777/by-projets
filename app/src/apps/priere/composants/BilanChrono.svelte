<script lang="ts">
  // « Amen » après le chrono libre : le détail par onglet, puis le temps est noté au point PA (le compte-rendu).
  import { untrack } from 'svelte';
  import Nu from './Nu.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { bulletins, secondesChrono, themes } from '../magasin.svelte.ts';
  import { abandonnerLibre, changerLibre, enregistrerLibre, relancerLibre } from '../chrono.svelte.ts';
  import { secondesDe } from '../annee.ts';
  import { bulletinDe, detail, estMoment } from '../libre.ts';
  import { duree, pluriel } from '../logique.ts';
  import { NOMS_MOMENTS } from '../modele.ts';
  import { ui } from '../etat.svelte.ts';

  const l = $derived(ui.libre!);
  const brut = untrack(() => secondesChrono());
  let minutes = $state(String(Math.max(1, Math.round(brut / 60))));
  let corrige = $state(false), sur = $state(false);
  const total = $derived(corrige ? secondesDe(minutes) : Math.max(brut, 60));
  const nomDe = (cle: string) => (estMoment(cle) ? NOMS_MOMENTS[cle] : themes().find((t) => t.cle === cle)?.nom ?? bulletins().find((b) => b.id === bulletinDe(cle))?.titre ?? 'Thème retiré');
  const parts = $derived(detail(l, Date.now()));
  const dit = $derived([
    l.coches.length ? pluriel(l.coches.length, 'point') + (l.coches.length > 1 ? ' de bulletin priés' : ' de bulletin prié') : '',
    l.portes.length ? pluriel(l.portes.length, 'demande') + (l.portes.length > 1 ? ' portées' : ' portée') : '',
    l.mercis.length ? pluriel(l.mercis.length, 'merci') : ''
  ].filter(Boolean).join(' · '));

  function noter() {
    const s = total, mercis = l.mercis.length;
    const jour = enregistrerLibre(s);
    if (!jour) return;
    dire(`C’est noté au compte-rendu : ${duree(s)}.`);
    routeur.aller(mercis ? `/priere/psaumes/${jour}?fin=${s}` : '/priere', true);
  }
</script>

{#snippet pied()}
  <button type="button" class="noir" disabled={total <= 0} onclick={noter}>Enregistrer {Math.round(total / 60)} min</button>
{/snippet}

<Nu {pied}>
  <h1>Amen.</h1>
  <label class="temps"><input aria-label="Minutes" inputmode="numeric" bind:value={minutes} oninput={() => (corrige = true)} /><span>minutes</span></label>
  {#if brut >= 4 * 3600}<p class="note">Le chrono est peut-être resté lancé. Corrige les minutes si besoin.</p>{/if}
  {#if parts.length}
    <ul>{#each parts as p (p.cle)}<li><span class="sf">{nomDe(p.cle)}</span><i style:width="{Math.max(4, Math.round((60 * p.secondes) / Math.max(brut, 1)))}%"></i><b>{duree(p.secondes)}</b></li>{/each}</ul>
  {/if}
  {#if dit}<p class="note">{dit}</p>{/if}
  <label class="bloc"><span class="rubrique">J’ai entendu</span><input class="ligne-ecrite" placeholder="Ce qu’Il m’a montré" value={l.entendu} oninput={(e) => changerLibre({ entendu: e.currentTarget.value })} /></label>
  <label class="bloc"><span class="rubrique">Je vais obéir</span><input class="ligne-ecrite" placeholder="Une seule chose" value={l.obeir} oninput={(e) => changerLibre({ obeir: e.currentTarget.value })} /></label>
  <div class="liens pousse">
    <button type="button" class="lien" onclick={relancerLibre}>Reprendre</button>
    <button type="button" class="lien gris" onclick={() => { if (sur) abandonnerLibre(); else sur = true; }}>{sur ? 'Toucher encore pour effacer ce temps' : 'Ne pas enregistrer'}</button>
  </div>
</Nu>

<style>
  h1 { margin: 4px 0 0; text-align: center; font-size: 52px; line-height: 1; }
  .temps { display: flex; flex-direction: column; align-items: center; flex: none; margin-top: 8px; }
  .temps input { width: 100%; border: 0; background: none; text-align: center; color: var(--encre); font-family: var(--serif); font-size: 76px; line-height: 1; padding: 0; }
  .temps span, .note { font-size: 13px; color: var(--gris); text-align: center; margin: 4px 0 0; }
  ul { list-style: none; margin: 16px 0 0; padding: 0; flex: none; }
  li { display: grid; grid-template-columns: 38% 1fr auto; align-items: center; gap: 10px; padding: 7px 0; }
  li span { font-size: 17px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  li i { display: block; height: 6px; border-radius: 3px; background: var(--encre); }
  li b { font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .bloc { display: block; margin-top: 16px; flex: none; }
  .liens { display: flex; justify-content: center; gap: 30px; padding-top: 14px; }
  .liens .lien { text-decoration: none; font-size: 14px; }
</style>
