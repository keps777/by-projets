<script lang="ts">
  // Un temps déjà fait, sans chrono.
  import Coque from '../../commun/Coque.svelte';
  import { ajouterJours } from '@core/dates.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { choixThemes, noterTemps } from '../magasin.svelte.ts';
  import { secondesDe } from '../annee.ts';
  import { duree } from '../logique.ts';
  import { point } from '../dessins.ts';
  import { MOMENTS, NOMS_MOMENTS, type Moment } from '../modele.ts';
  import { jourEnLettres, terminer } from '../etat.svelte.ts';

  let minutes = $state('30');
  let jour = $state(aujourdhui());
  let autre = $state(false);
  const moments = MOMENTS.filter((m) => !choixThemes().retires.includes(m));
  let moment = $state<Moment>(moments.includes('merci') ? 'merci' : moments[0] ?? 'merci');
  const auj = $derived(aujourdhui());
  const hier = $derived(ajouterJours(auj, -1));
  const total = $derived(secondesDe(minutes));
  const n = $derived(total / 60);
  const valide = $derived(total > 0 && jour !== '' && jour <= auj);
  const part = $derived(Math.min(1, n / 60));
  const bout = $derived(point(150, 130, 360 * part - 90));
  const changer = (d: number) => (minutes = String(Math.min(24 * 60, Math.max(0, n + d))));

  function ajouter() {
    const saisie = valide ? noterTemps(jour, total) : null;
    if (!saisie) return;
    terminer({ saisie, jour, debut: null, secondes: total, moments: { [moment]: total }, mercis: 0, demandes: 0, entendu: '', obeir: '' });
    dire(`C’est noté : ${duree(total)}.`);
    routeur.retour('/priere/parcours');
  }
</script>

<Coque titre="Un temps déjà fait." retour="/priere/parcours" action={{ label: `Ajouter ${duree(total)}`, onclick: ajouter, desactive: !valide }}>
  <div class="cadran">
    <svg viewBox="0 0 300 300" aria-hidden="true">
      <circle cx="150" cy="150" r="130" fill="none" stroke="var(--trait)" stroke-width="10" />
      <circle cx="150" cy="150" r="130" fill="none" stroke="var(--encre)" stroke-width="10" stroke-dasharray="{(2 * Math.PI * 130 * part).toFixed(1)} 999" transform="rotate(-90 150 150)" />
      <circle cx={bout[0].toFixed(1)} cy={bout[1].toFixed(1)} r="11" fill="var(--rouge)" />
    </svg>
    <label><input aria-label="Minutes" inputmode="numeric" bind:value={minutes} /><span class="petit">minutes</span></label>
  </div>
  <div class="boutons">
    <button type="button" class="rond" aria-label="Moins" onclick={() => changer(-5)}>−</button>
    <button type="button" class="rond" aria-label="Plus" onclick={() => changer(5)}>+</button>
  </div>
  <div class="puces pousse" role="group" aria-label="Quand">
    <button type="button" class="puce" aria-pressed={!autre && jour === auj} onclick={() => { jour = auj; autre = false; }}>Aujourd’hui</button>
    <button type="button" class="puce" aria-pressed={!autre && jour === hier} onclick={() => { jour = hier; autre = false; }}>Hier</button>
    <button type="button" class="puce" aria-pressed={autre} onclick={() => (autre = true)}>Autre date</button>
  </div>
  {#if autre}
    <input class="champ date" type="date" aria-label="La date" max={auj} bind:value={jour} />
    {#if jour}<p class="petit">{jourEnLettres(jour)}</p>{/if}
  {/if}
  <div class="puces quoi" role="group" aria-label="Moment">
    {#each moments as m (m)}<button type="button" class="puce" aria-pressed={moment === m} onclick={() => (moment = m)}>{NOMS_MOMENTS[m]}</button>{/each}
  </div>
</Coque>

<style>
  .cadran { position: relative; width: 100%; max-width: 280px; margin: 10px auto 0; flex: none; }
  svg { display: block; width: 100%; overflow: visible; }
  label { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  input[inputmode] { width: 170px; border: 0; background: none; padding: 0; text-align: center; color: var(--encre); font-family: var(--serif); font-size: 80px; line-height: 1; }
  .boutons { display: flex; justify-content: center; gap: 60px; margin-top: 16px; flex: none; }
  .boutons .rond { width: 62px; height: 62px; border-radius: 31px; border-color: var(--moyen); font-size: 28px; }
  .pousse { margin-top: auto; padding-top: 16px; flex: none; }
  .date { margin-top: 8px; flex: none; min-height: 48px; }
  .quoi { margin-top: 10px; flex: none; }
</style>
