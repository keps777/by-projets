<script lang="ts">
  // La semaine d'un coup d'œil : le temps en retraite en très grand, l'objectif de la semaine, le total du mois (spec §39.9).
  import { lundiDe, moisDe } from '@core/dates.ts';
  import JourEnGrand from '../../commun/accueil/JourEnGrand.svelte';
  import { aujourdhui, horloge } from '../../../data/temps.svelte.ts';
  import { fixerObjectif, objectif, retraites } from '../depot.ts';
  import { dureeTexte } from '../logique.ts';
  import { bilanSemaine, parJour } from '../semaine.ts';

  const jour = $derived(aujourdhui());
  const liste = $derived(retraites());
  const s = $derived(bilanSemaine(liste, lundiDe(jour), horloge.maintenant));
  const but = $derived(objectif());
  const cible = $derived(but ? but.minutes * 60 : 0);
  const mois = $derived([...parJour(liste, horloge.maintenant)].filter(([j]) => j.startsWith(moisDe(jour))).reduce((t, [, x]) => t + x, 0));
  const duree = (x: number) => dureeTexte(x / 60);
  const reste = $derived(!but ? 'Pas d’objectif de la semaine' : s.secondes >= cible ? '✓ Objectif atteint' : `Reste ${duree(cible - s.secondes)}`);
  const faites = $derived(!s.faites ? 'Pas encore de retraite' : s.faites > 1 ? `${s.faites} retraites faites` : '1 retraite faite');

  const CHOIX = [0, 60, 180, 480, 1440];
  let ouvert = $state(false);
  function choisir(minutes: number) { fixerObjectif(minutes); ouvert = false; }
  // Ou un nombre d'heures écrit à la main.
  let autre = $state<number | null>(null);
  function fixerAutre(e: SubmitEvent) {
    e.preventDefault();
    const m = Math.round((autre ?? 0) * 60);
    if (m > 0 && m <= 168 * 60) { choisir(m); autre = null; }
  }
</script>

<JourEnGrand titre="Cette semaine" href="/retraites/passees" aria="Cette semaine : {duree(s.secondes)} en retraite{but ? ` sur ${duree(cible)}` : ''}. {reste}. {faites}"
  valeur={duree(s.secondes)} cible={but ? `sur ${duree(cible)}` : ''} pct={but ? (100 * s.secondes) / cible : null} {reste} discret={!but}
  gauche={faites} droite="Mois {duree(mois)}" />

<button type="button" class="regler" aria-expanded={ouvert} onclick={() => (ouvert = !ouvert)}>Objectif par semaine : {but ? duree(cible) : 'aucun'} ▾</button>
{#if ouvert}
  <div class="choix-o" role="group" aria-label="Objectif par semaine">
    {#each CHOIX as m (m)}<button type="button" class="puce" aria-pressed={(but?.minutes ?? 0) === m} onclick={() => choisir(m)}>{m ? dureeTexte(m) : 'Aucun'}</button>{/each}
  </div>
  <form class="main" onsubmit={fixerAutre}>
    <input class="champ" type="number" inputmode="decimal" min="0.25" max="168" step="0.25" aria-label="Autre objectif, en heures" placeholder="Autre (heures)" bind:value={autre} />
    <button type="submit" class="puce" disabled={!autre}>Garder</button>
  </form>
{/if}

<style>
  .regler { flex: none; align-self: flex-end; min-height: 40px; background: none; border: 0; padding: 0; color: var(--gris); font-size: 14px; }
  .choix-o { flex: none; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
  .choix-o .puce { min-height: 44px; }
  .main { flex: none; display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
  .main input { width: 170px; min-height: 44px; box-sizing: border-box; font-size: 16px; }
  .main .puce { min-height: 44px; }
  .choix-o [aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
</style>
