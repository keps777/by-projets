<script lang="ts">
  // Toutes les dates, dans l'ordre, autour d'aujourd'hui.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { jourCourt, jourProche } from '../dates.ts';
  import { papiers } from '../depot.ts';
  import { parcours } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const dates = $derived(parcours(papiers(), auj));
  const avant = $derived(dates.filter((d) => d.passee));
  const apres = $derived(dates.filter((d) => !d.passee));
  const prochaine = $derived(dates[0]);
  const titre = $derived(dates.length ? `${dates.length} ${dates.length > 1 ? 'dates' : 'date'}, dans l’ordre` : 'Aucune date');
</script>

<Coque {titre} surtitre="Parcours" retour="/papiers" onglets={onglets('parcours')}
  action={prochaine ? { label: 'Ouvrir la prochaine', onclick: () => routeur.aller(`/papiers/chemin/${prochaine.id}`) } : { label: 'Ajouter un papier', onclick: () => routeur.aller('/papiers/ajouter') }}>
  {#if !dates.length}
    <p class="discret">Les échéances de tes papiers se rangeront ici, de la plus proche à la plus lointaine.</p>
  {:else}
    <div class="file">
      {#each avant as d (d.id + d.jour + d.texte)}
        <a href="/papiers/chemin/{d.id}"><i aria-hidden="true"></i><span class="jour">{jourProche(d.jour, auj)}</span><span class="texte">{d.texte}</span></a>
      {/each}
      <p class="ici"><i aria-hidden="true"></i><span class="jour">{jourCourt(auj)}</span><span class="texte">Aujourd’hui</span></p>
      {#each apres as d (d.id + d.jour + d.texte)}
        <a href="/papiers/chemin/{d.id}"><i aria-hidden="true"></i><span class="jour">{jourProche(d.jour, auj)}</span><span class="texte">{d.texte}</span></a>
      {/each}
    </div>
  {/if}
</Coque>

<style>
  .file { position: relative; }
  .file::before { content: ''; position: absolute; left: 8px; top: 24px; bottom: 24px; width: 2px; background: var(--trait); }
  a, p { position: relative; display: flex; align-items: center; gap: 14px; min-height: 58px; margin: 0; color: var(--encre); text-decoration: none; }
  i { flex: none; width: 18px; height: 18px; box-sizing: border-box; border-radius: 9px; border: 2px solid var(--gris); background: var(--papier); }
  .ici i { border: 0; background: var(--rouge); }
  .ici .texte { font-weight: 700; }
  .jour { flex: none; width: 92px; font-size: 14px; font-weight: 600; }
  .texte { min-width: 0; font-size: 16px; overflow-wrap: anywhere; }
</style>
