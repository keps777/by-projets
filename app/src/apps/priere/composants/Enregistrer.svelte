<script lang="ts">
  // Un chrono arrêté hors de la prière guidée (jour difficile, onglet Jour) : le noter au point PA.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { abandonnerChrono, etatChrono, jourChrono, noterTemps, reprendreChrono, secondesChrono } from '../magasin.svelte.ts';
  import { secondesDe } from '../annee.ts';
  import { duree } from '../logique.ts';
  import { terminer, ui } from '../etat.svelte.ts';

  const ouvert = $derived(ui.fin && etatChrono() === 'arret');
  let minutes = $state('');
  let touche = $state(false);
  let sur = $state(false);
  $effect(() => { if (ouvert) untrack(() => { minutes = String(Math.round(secondesChrono() / 60)); touche = false; sur = false; }); });
  const total = $derived(touche ? secondesDe(minutes) : secondesChrono());

  function enregistrer() {
    const jour = jourChrono();
    const saisie = jour && total > 0 ? noterTemps(jour, total) : null;
    if (!jour || !saisie) return;
    terminer({ saisie, jour, debut: null, secondes: total, moments: {}, mercis: 0, demandes: 0, entendu: '', obeir: '' });
    abandonnerChrono();
    ui.fin = false;
    dire(`C’est noté : ${duree(total)}.`);
  }
  function reprendre() { reprendreChrono(); ui.fin = false; }
</script>

<Volet {ouvert} onfermer={() => (ui.fin = false)} label="Ton temps de prière">
  <h2 class="serif-titre">Ton temps de prière</h2>
  <p class="grand">{duree(total)}</p>
  {#if secondesChrono() >= 4 * 3600}<p class="petit">Le chrono est peut-être resté lancé. Corrige la durée si besoin.</p>{/if}
  <label class="petit">Minutes<input class="champ" inputmode="numeric" bind:value={minutes} oninput={() => (touche = true)} /></label>
  <button type="button" class="noir" disabled={total <= 0} onclick={enregistrer}>Enregistrer</button>
  <button type="button" class="second" onclick={reprendre}>Reprendre</button>
  <button type="button" class="lien gris" onclick={() => { if (sur) { abandonnerChrono(); ui.fin = false; } else sur = true; }}>{sur ? 'Toucher encore pour effacer ce temps' : 'Ne pas enregistrer'}</button>
</Volet>

<style>
  h2 { margin: 0; font-size: 28px; }
  p { margin: 0; }
  .grand { font-family: var(--serif); font-size: 48px; line-height: 1.1; text-align: center; }
  label .champ { margin-top: 4px; }
</style>
