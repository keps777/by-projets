<script lang="ts">
  // Après « Amen » : le temps du chrono, corrigeable, puis noté au point PA.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { chronos } from '../../../data/chronos.svelte.ts';
  import { abandonnerChrono, annulerDernierTemps, cleChrono, etatChrono, mesTemps, noterTemps, reprendreChrono, secondesChrono } from '../magasin.svelte.ts';
  import { duree } from '../logique.ts';
  import { ui } from '../etat.svelte.ts';

  const ouvert = $derived((etatChrono() === 'arret' && !ui.cacheFin) || ui.note !== null);
  const secondes = $derived(secondesChrono());
  let h = $state('0'), m = $state('0');
  let touche = $state(false);
  let sur = $state(false);

  // Les champs se remplissent à l'arrêt seulement : le chrono relit l'horloge, qui ne doit pas écraser une correction.
  const arrete = $derived(etatChrono() === 'arret');
  $effect(() => {
    if (!arrete) return;
    untrack(() => {
      const min = Math.round(secondesChrono() / 60);
      h = String(Math.floor(min / 60)); m = String(min % 60); touche = false; sur = false;
    });
  });

  const nombre = (t: string) => Number(t.replace(/\D/g, '')) || 0;
  const total = $derived(touche ? nombre(h) * 3600 + nombre(m) * 60 : secondes);

  function enregistrer() {
    const jour = chronos.sessions[cleChrono()]?.jour;
    if (!jour || total <= 0 || !noterTemps(jour, total)) return;
    ui.note = total;
    abandonnerChrono();
  }
  function fermer() { if (ui.note !== null) ui.note = null; else ui.cacheFin = true; }
  function annuler() { if (annulerDernierTemps()) ui.note = null; }
</script>

<Volet {ouvert} onfermer={fermer} label="Ton temps de prière">
  {#if ui.note !== null}
    <div class="centre">
      <h2>C’est noté.</h2>
      <p class="grand">{duree(ui.note)}</p>
      <p class="discret">Aujourd’hui : {duree(mesTemps().jour)} · cette semaine : {duree(mesTemps().semaine)}</p>
    </div>
    <button type="button" class="noir" onclick={fermer}>Amen</button>
    <button type="button" class="lien gris" onclick={annuler}>Annuler cet enregistrement</button>
  {:else}
    <h2>Ton temps de prière</h2>
    <p class="grand">{duree(total)}</p>
    {#if secondes >= 4 * 3600}<p class="discret">Le chrono est peut-être resté lancé. Corrige la durée si besoin.</p>{/if}
    <div class="champs">
      <label>Heures<input class="champ" inputmode="numeric" bind:value={h} oninput={() => (touche = true)} /></label>
      <label>Minutes<input class="champ" inputmode="numeric" bind:value={m} oninput={() => (touche = true)} /></label>
    </div>
    <button type="button" class="noir" disabled={total <= 0} onclick={enregistrer}>Enregistrer</button>
    <button type="button" class="second" onclick={reprendreChrono}>Reprendre la prière</button>
    <button type="button" class="lien gris" onclick={() => { if (sur) abandonnerChrono(); else sur = true; }}>{sur ? 'Toucher encore pour effacer ce temps' : 'Ne pas enregistrer'}</button>
  {/if}
</Volet>

<style>
  h2 { margin: 0; font-size: 28px; }
  .centre { text-align: center; }
  .grand { margin: 0; font-family: var(--serif); font-size: 48px; line-height: 1.1; font-variant-numeric: tabular-nums; }
  p { margin: 0; }
  .champs { display: flex; gap: 12px; }
  label { flex: 1; font-size: 13px; color: var(--gris); display: flex; flex-direction: column; gap: 4px; }
</style>
