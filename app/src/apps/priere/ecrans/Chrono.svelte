<script lang="ts">
  // Le chrono libre : le temps total, et des onglets en tuiles. Celui qu'on touche se remplit (spec §22).
  import Nu from '../composants/Nu.svelte';
  import Tuile from '../composants/Tuile.svelte';
  import ContenuOnglet from '../composants/ContenuOnglet.svelte';
  import CompteRetraite from '../composants/CompteRetraite.svelte';
  import BilanChrono from '../composants/BilanChrono.svelte';
  import FeuilleTheme from '../composants/FeuilleTheme.svelte';
  import { veiller } from '../composants/eveil.ts';
  import { horloge } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { bulletins, etatChrono, jourPriere, reglages, secondesChrono, themes } from '../magasin.svelte.ts';
  import { themeDe } from '../themes.ts';
  import { amenLibre, pauserLibre, relancerLibre, toucher } from '../chrono.svelte.ts';
  import { faitsDu } from '../bulletins.ts';
  import { bulletinDe, cleBulletin, ecoule, estMoment } from '../libre.ts';
  import { dureeChrono } from '../logique.ts';
    import { ui } from '../etat.svelte.ts';

  const l = $derived(ui.libre!);
  const etat = $derived(etatChrono());
  const enCours = $derived(etat === 'cours' && l.depuis !== null);
  const jour = $derived(jourPriere());
  const durees = $derived(reglages().durees);
  const ms = (cle: string) => ecoule(l, cle, horloge.maintenant);
  const temps = (cle: string) => dureeChrono(Math.round(ms(cle) / 1000));
  const nomActif = $derived(!l.actif ? '' : themes().find((t) => t.cle === l.actif)?.nom ?? bulletins().find((b) => b.id === bulletinDe(l.actif))?.titre ?? '');
  const libres = $derived(bulletins().filter((b) => !themeDe(b, themes())));
  /** Les sujets priés sur les sujets des bulletins d'un thème. */
  function compte(cle: string): string {
    const ses = bulletins().filter((b) => themeDe(b, themes()) === cle);
    return ses.length ? `${ses.reduce((n, b) => n + faitsDu(b, jour).length, 0)}/${ses.reduce((n, b) => n + b.sujets.length, 0)}` : '';
  }
  let nouveau = $state(false);

  // Arrêté ailleurs (onglet Jour de Luther Life) : les onglets s'arrêtent aussi.
  $effect(() => { if (etat === 'arret' && l.depuis !== null) pauserLibre(); });
  $effect(() => { if (enCours && !l.amen) return veiller(); });
</script>

{#snippet etatDit()}
  <span class="etat">{enCours ? (nomActif ? `En prière · ${nomActif}` : 'Le temps court') : 'En pause'}</span>
{/snippet}
{#snippet total()}
  <p class="total" class:pause={!enCours} role="timer" aria-label="Temps total">{dureeChrono(secondesChrono())}</p>
  {#if l.retraite}<CompteRetraite minutes={l.retraite} />{/if}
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
      {#each themes() as t (t.cle)}
        <Tuile nom={t.nom} temps={temps(t.cle)} detail={compte(t.cle)} part={ms(t.cle) / 1000 / ((t.moment && durees[t.moment]) || 300)} actif={l.actif === t.cle} {enCours} onclick={() => toucher(t.cle)} />
      {/each}
      {#each libres as b (b.id)}
        {@const cle = cleBulletin(b.id)}
        {@const n = faitsDu(b, jour).length}
        <Tuile nom={b.titre} temps={temps(cle)} detail={`${n}/${b.sujets.length}`} part={b.sujets.length ? n / b.sujets.length : 0} actif={l.actif === cle} {enCours} onclick={() => toucher(cle)} />
      {/each}
      <button type="button" class="plus-theme" onclick={() => (nouveau = true)}><span aria-hidden="true">+</span>Thème</button>
    </div>
    <section class="contenu" aria-label="Ce que je prie">{#key l.actif}<ContenuOnglet />{/key}</section>
    <FeuilleTheme ouvert={nouveau} fermer={() => (nouveau = false)} fait={toucher} />
  </Nu>
{/if}

<style>
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .etat { min-width: 0; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px; }
  .total { margin: 8px 0 10px; text-align: center; font-family: var(--serif); font-size: 76px; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  .total.pause { color: var(--gris); }
  .tuiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; flex: none; padding-top: 4px; }
  .plus-theme { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; height: 98px; border: 1px dashed var(--moyen); border-radius: 16px; background: none; color: var(--gris); font-size: 14px; font-weight: 600; }
  .plus-theme span { font-size: 26px; line-height: 1; font-weight: 400; }
  .contenu { display: flex; flex-direction: column; flex: none; margin-top: 16px; padding-bottom: 8px; }
</style>
