<script lang="ts">
  // Ajouter une tâche : elle entre dans Luther Life, avec ses points.
  import type { Jour } from '@core/types.ts';
  import type { Frequence } from '@core/recurrence.ts';
  import { jourSemaine } from '@core/dates.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Crans from './Crans.svelte';
  import { creer, sourcesPossibles } from '../depot.ts';
  import { DEFAUT, DIFFICULTES, PRIORITES, decompte, dureeDite, frequence as pointsFrequence, heureDite } from '../logique.ts';

  let { ouvert, jour, minutes, onfermer }: { ouvert: boolean; jour: Jour; minutes: number; onfermer: () => void } = $props();

  let titre = $state(''), date = $state(''), heure = $state(''), duree = $state(30);
  let freq = $state<Frequence>('une_fois'), jours = $state<number[]>([]), rappel = $state(true);
  let priorite = $state(DEFAUT), difficulte = $state(DEFAUT), source = $state('');
  // À l'ouverture : aujourd'hui, au prochain quart d'heure.
  let etaitOuvert = false;
  $effect(() => {
    if (ouvert && !etaitOuvert) {
      titre = ''; date = jour; heure = heureDite(Math.min(1425, Math.ceil((minutes + 1) / 15) * 15)).padStart(5, '0');
      duree = 30; freq = 'une_fois'; jours = []; rappel = true; priorite = DEFAUT; difficulte = DEFAUT; source = '';
    }
    etaitOuvert = ouvert;
  });
  const joursChoisis = $derived(jours.length ? jours : [jourSemaine(date || jour)]);
  const points = $derived(decompte({ priorite, difficulte }, { frequence: freq, jours: joursChoisis }, 0).base);
  const FREQUENCES: [Frequence, string][] = [['une_fois', 'Une fois'], ['quotidien', 'Chaque jour'], ['hebdo', 'Chaque semaine'], ['mensuel', 'Chaque mois']];
  const basculer = (i: number) => (jours = joursChoisis.includes(i) ? joursChoisis.filter((x) => x !== i) : [...joursChoisis, i].sort());

  function ajouter() {
    const [h, m] = heure.split(':').map(Number);
    if (!titre.trim() || !date || Number.isNaN(h) || !(duree >= 5)) return;
    creer({ titre: titre.trim(), jour: date, heure: h * 60 + m, dureeMin: Math.min(1440, Math.round(duree)), frequence: freq, jours: joursChoisis, rappel, choix: { priorite, difficulte, ...(source ? { source } : {}) } });
    dire(date === jour ? 'Tâche ajoutée' : 'Tâche ajoutée à ce jour-là');
    onfermer();
  }
</script>

<Volet {ouvert} {onfermer} label="Nouvelle tâche">
  <div class="signet volet">
    <h2>Nouvelle tâche</h2>
    <label class="etiquette">Quoi <input class="champ" bind:value={titre} placeholder="Ce que je dois faire" /></label>
    <div class="duo">
      <label class="etiquette">Jour <input class="champ" type="date" bind:value={date} /></label>
      <label class="etiquette">Heure <input class="champ" type="time" bind:value={heure} /></label>
    </div>
    <p class="etiquette">Durée prévue</p>
    <div class="rangee" role="group" aria-label="Durée prévue">
      {#each [15, 30, 60, 120] as m (m)}<button type="button" class="puce" aria-pressed={duree === m} onclick={() => (duree = m)}>{dureeDite(m * 60)}</button>{/each}
      <input class="champ court" inputmode="numeric" aria-label="Durée en minutes" bind:value={duree} />
      <span class="discret">min</span>
    </div>
    <p class="etiquette">Fréquence</p>
    <div class="rangee" role="group" aria-label="Fréquence">
      {#each FREQUENCES as [id, nom] (id)}<button type="button" class="puce" aria-pressed={freq === id} onclick={() => (freq = id)}>{nom}</button>{/each}
    </div>
    {#if freq === 'hebdo'}
      <div class="semaine" role="group" aria-label="Jours de la semaine">
        {#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as l, i (i)}<button type="button" class="puce" aria-label={['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'][i]} aria-pressed={joursChoisis.includes(i)} onclick={() => basculer(i)}>{l}</button>{/each}
      </div>
    {/if}
    <p class="discret">{pointsFrequence({ frequence: freq, jours: joursChoisis }).nom} : +{pointsFrequence({ frequence: freq, jours: joursChoisis }).points} points</p>

    <Crans titre="Priorité" crans={PRIORITES} valeur={priorite} onchoisir={(id) => (priorite = id)} />
    <Crans titre="Difficulté" crans={DIFFICULTES} valeur={difficulte} onchoisir={(id) => (difficulte = id)} />

    <label class="etiquette">Temps repris de
      <select class="champ" bind:value={source}>
        <option value="">Automatique (d’après le titre)</option>
        <option value="aucune">Aucune application</option>
        {#each sourcesPossibles() as s (s.code)}<option value={s.code}>{s.nom}</option>{/each}
      </select>
    </label>
    <label class="coche"><input type="checkbox" bind:checked={rappel} /> Me le rappeler par notification</label>
    <button type="button" class="plein" disabled={!titre.trim()} onclick={ajouter}>Ajouter · {points} points</button>
  </div>
</Volet>

<style>
  .volet { display: flex; flex-direction: column; gap: 12px; background: none; }
  h2 { margin: 0; font-size: 26px; }
  p { margin: 0; }
  .etiquette { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; color: var(--gris); min-width: 0; }
  .etiquette .champ { font-weight: 400; min-height: 48px; }
  .duo { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 10px; }
  .rangee { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .signet .rangee .court { width: 72px; min-height: 40px; padding: 8px 10px; }
  .semaine { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
  .semaine .puce { padding: 0; }
  .coche { display: flex; align-items: center; gap: 10px; font-size: 15px; min-height: 40px; }
  .coche input { width: 22px; height: 22px; accent-color: var(--encre); }
  .plein { min-height: 54px; border-radius: 16px; border: 1px solid var(--encre); background: var(--encre); color: var(--papier); font: 600 16px var(--sans); }
  .plein:disabled { opacity: 0.35; }
</style>
