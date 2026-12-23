<script lang="ts">
  // Les moments de prière du jour, et le réglage de leurs heures.
  import { heure } from '../dates.ts';
  import { modifierProjet } from '../depot.ts';
  import { duChamp, enChamp, heuresDe, moments, prie } from '../journee.ts';
  import { MOMENTS_MAX, type Forme, type Jeune, type Projet } from '../modele.ts';

  let { projet, jeune, forme }: { projet: Projet; jeune: Jeune; forme: Forme } = $props();

  const liste = $derived(moments(projet, forme));
  let reglage = $state(false);
  let champs = $state<string[]>([]);

  function ouvrir() { champs = heuresDe(projet, forme).map(enChamp); reglage = true; }
  function ajouter() { champs = [...champs, '21:00']; }
  function garder() {
    const heures = champs.map(duChamp).filter((x): x is number => x !== null);
    modifierProjet(projet.id, { heures });
    reglage = false;
  }
</script>

<section class="carte" aria-label="Moments de prière">
  <span class="entete"><span class="titre-carte">Tes moments de prière</span>
    {#if !reglage}<button type="button" class="lien gris regler" onclick={ouvrir}>Changer les heures</button>{/if}</span>
  {#if reglage}
    {#each champs as _, i (i)}
      <span class="rang-heure">
        <input type="time" class="champ" aria-label="Heure du moment {i + 1}" bind:value={champs[i]} />
        {#if champs.length > 1}<button type="button" class="puce" aria-label="Retirer le moment {i + 1}" onclick={() => (champs = champs.filter((_, k) => k !== i))}>Retirer</button>{/if}
      </span>
    {/each}
    <span class="boutons">
      {#if champs.length < MOMENTS_MAX}<button type="button" class="puce" onclick={ajouter}>Ajouter une heure</button>{/if}
      <button type="button" class="puce" aria-pressed="true" onclick={garder}>Garder ces heures</button>
      <button type="button" class="puce" onclick={() => (reglage = false)}>Fermer</button>
    </span>
    <p class="discret">L’application n’envoie pas encore de rappel : pose une alarme si tu veux.</p>
  {:else}
    <ul>
      {#each liste as m (m.minutes)}
        {@const fait = prie(jeune, m, liste)}
        <li><span class="coche" class:faite={fait} role="img" aria-label={fait ? 'prié' : 'à venir'}>{fait ? '✓' : ''}</span><b>{heure(m.minutes)}</b><span>{m.nom}</span></li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  ul { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  li { display: flex; align-items: center; gap: 12px; font-size: 15px; }
  li b { min-width: 56px; font-weight: 600; }
  .regler { font-size: 13px; padding: 0; min-height: 32px; }
  .rang-heure { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
  .rang-heure input { flex: 1; min-width: 0; }
</style>
