<script lang="ts">
  // Le chrono libre : le temps total, et des onglets en tuiles. Celui qu'on touche se remplit (spec §22).
  import Nu from '../composants/Nu.svelte';
  import Tuile from '../composants/Tuile.svelte';
  import ContenuOnglet from '../composants/ContenuOnglet.svelte';
  import BilanChrono from '../composants/BilanChrono.svelte';
  import { veiller } from '../composants/eveil.ts';
  import { horloge } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { bulletins, etatChrono, jourPriere, reglages, secondesChrono } from '../magasin.svelte.ts';
  import { amenLibre, pauserLibre, relancerLibre, toucher } from '../chrono.svelte.ts';
  import { faitsDu } from '../bulletins.ts';
  import { bulletinDe, cleBulletin, ecoule, estMoment } from '../libre.ts';
  import { dureeChrono } from '../logique.ts';
  import { MOMENTS, NOMS_MOMENTS } from '../modele.ts';
  import { ui } from '../etat.svelte.ts';

  const l = $derived(ui.libre!);
  const etat = $derived(etatChrono());
  const enCours = $derived(etat === 'cours' && l.depuis !== null);
  const jour = $derived(jourPriere());
  const durees = $derived(reglages().durees);
  const ms = (cle: string) => ecoule(l, cle, horloge.maintenant);
  const temps = (cle: string) => dureeChrono(Math.round(ms(cle) / 1000));
  const nomActif = $derived(!l.actif ? '' : estMoment(l.actif) ? NOMS_MOMENTS[l.actif] : bulletins().find((b) => b.id === bulletinDe(l.actif))?.titre ?? '');

  // Arrêté ailleurs (onglet Jour de Luther Life) : les onglets s'arrêtent aussi.
  $effect(() => { if (etat === 'arret' && l.depuis !== null) pauserLibre(); });
  $effect(() => { if (enCours && !l.amen) return veiller(); });
</script>

{#snippet etatDit()}
  <span class="etat">{enCours ? (nomActif ? `En prière · ${nomActif}` : 'Le temps court') : 'En pause'}</span>
{/snippet}
{#snippet total()}
  <p class="total" class:pause={!enCours} role="timer" aria-label="Temps total">{dureeChrono(secondesChrono())}</p>
{/snippet}
{#snippet pied()}
  {#if enCours}
    <button type="button" class="second" onclick={pauserLibre}>Pause</button>
    <button type="button" class="noir" onclick={amenLibre}>Amen</button>
  {:else}
    <button type="button" class="second" onclick={amenLibre}>Amen</button>
    <button type="button" class="noir" onclick={relancerLibre}>Reprendre</button>
  {/if}
{/snippet}

{#if l.amen}
  <BilanChrono />
{:else}
  <Nu fermer={() => routeur.aller('/priere')} droite={etatDit} haut={total} {pied}>
    <h1 class="sr">Chrono de prière</h1>
    <div class="tuiles" role="group" aria-label="Où je prie">
      {#each MOMENTS as m (m)}
        <Tuile nom={NOMS_MOMENTS[m]} temps={temps(m)} part={ms(m) / 1000 / (durees[m] || 180)} actif={l.actif === m} {enCours} onclick={() => toucher(m)} />
      {/each}
      {#each bulletins() as b (b.id)}
        {@const cle = cleBulletin(b.id)}
        {@const n = faitsDu(b, jour).length}
        <Tuile nom={b.titre} temps={temps(cle)} detail={`${n}/${b.sujets.length}`} part={b.sujets.length ? n / b.sujets.length : 0} actif={l.actif === cle} {enCours} onclick={() => toucher(cle)} />
      {/each}
    </div>
    <section class="contenu" aria-label="Ce que je prie">{#key l.actif}<ContenuOnglet />{/key}</section>
  </Nu>
{/if}

<style>
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .etat { min-width: 0; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px; }
  .total { margin: 8px 0 10px; text-align: center; font-family: var(--serif); font-size: 76px; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  .total.pause { color: var(--gris); }
  .tuiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; flex: none; padding-top: 4px; }
  .contenu { display: flex; flex-direction: column; flex: none; margin-top: 16px; padding-bottom: 8px; }
</style>
