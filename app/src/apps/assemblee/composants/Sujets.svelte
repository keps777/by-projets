<script lang="ts">
  // Les sujets de prière : ouverts jusqu'à ce qu'ils soient exaucés (spec §43).
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ajouterSujet, exaucer, sujets, supprimerSujet } from '../depot.ts';
  import Supprimer from './Supprimer.svelte';

  const liste = $derived(sujets().filter((s) => !s.exauce || s.exauce === aujourdhui()));
  let neuf = $state('');
  function ajouter(e: SubmitEvent) {
    e.preventDefault();
    ajouterSujet(neuf);
    neuf = '';
  }
</script>

{#if liste.length}
  <ul class="a-liste filets">
    {#each liste as s (s.id)}
      <li>
        <button type="button" class="coche" class:faite={s.exauce} aria-pressed={!!s.exauce} aria-label="Exaucé : {s.texte}" onclick={() => exaucer(s.id)}><span aria-hidden="true">{s.exauce ? '✓' : ''}</span></button>
        <span class="texte" class:barre={s.exauce}>{s.texte}</span>
        <Supprimer texte="✕" confirmer="Retirer ?" nom="Retirer le sujet : {s.texte}" onconfirme={() => supprimerSujet(s.id)} />
      </li>
    {/each}
  </ul>
{/if}
<form onsubmit={ajouter}>
  <input class="champ" aria-label="Nouveau sujet de prière" placeholder="Nouveau sujet" bind:value={neuf} maxlength="120" enterkeyhint="done" />
  <button type="submit" class="puce" disabled={!neuf.trim()}>Ajouter</button>
</form>
<p class="note">Prénoms seulement : rien de la santé, de l’argent ni de la vie privée. Coche ce que Dieu a exaucé.</p>

<style>
  li { display: flex; align-items: center; gap: 8px; min-height: 52px; }
  .texte { flex: 1; min-width: 0; font-size: 16px; overflow-wrap: anywhere; padding: 8px 0; }
  .barre { color: var(--gris); text-decoration: line-through; }
  .coche { flex: none; width: 44px; height: 44px; margin-left: -8px; background: none; border: 0; display: flex; align-items: center; justify-content: center; }
  .coche span { width: 26px; height: 26px; box-sizing: border-box; border-radius: 50%; border: 2px solid var(--gris); display: flex; align-items: center; justify-content: center; font-size: 15px; color: var(--papier); }
  .coche.faite span { background: var(--encre); border-color: var(--encre); }
  form { display: flex; gap: 8px; margin-top: 8px; }
  form .champ { flex: 1; min-width: 0; min-height: 48px; }
  form .puce { min-height: 48px; border-radius: 14px; }
  form .puce:disabled { opacity: 0.35; }
  .note { margin: 8px 0 0; font-size: 13px; color: var(--gris); line-height: 1.45; }
</style>
