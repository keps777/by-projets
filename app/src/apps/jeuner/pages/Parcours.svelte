<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Ronde from '../composants/Ronde.svelte';
  import { jourCourt } from '../dates.ts';
  import { projets } from '../depot.ts';
  import { semaine, vecus } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(maintenantLocal().jour);
  const annee = $derived(jour.slice(0, 4));
  const tous = $derived(projets());
  const joursVecus = $derived(tous.flatMap((p) => p.jeunes).filter((j) => j.rompu && j.jour.startsWith(annee)).map((j) => j.jour));
  const exauces = $derived(tous.filter((p) => p.exauce?.jour.startsWith(annee)).sort((a, b) => b.exauce!.jour.localeCompare(a.exauce!.jour)));
</script>

<Coque titre="Ton année {annee}" surtitre="Parcours" onglets={onglets('parcours')} action={{ label: 'Écrire un merci', onclick: () => routeur.aller('/jeuner/ecrire?genre=merci') }}>
  <Ronde jeunees={new Set(joursVecus.map(semaine))} exaucees={exauces.map((p) => semaine(p.exauce!.jour))} courante={semaine(jour)} total={exauces.length} />
  <p class="legende" aria-hidden="true"><span><i class="trait"></i>semaine de jeûne</span><span><i class="losange"></i>prière exaucée</span></p>
  <p class="centre bilan">{joursVecus.length} {joursVecus.length > 1 ? 'jours de jeûne vécus' : 'jour de jeûne vécu'} cette année</p>
  <div class="pile">
    {#each exauces as p (p.id)}
      <a class="carte ligne" href="/jeuner/projet/{p.id}">
        <i class="losange gros" aria-hidden="true"></i>
        <span class="corps"><span class="titre-carte">{p.intention}</span><span class="sous">{p.exauce!.mot || `Exaucée après ${vecus(p)} ${vecus(p) > 1 ? 'jours' : 'jour'} de jeûne`}</span></span>
        <b class="quand">{jourCourt(p.exauce!.jour)}</b>
      </a>
    {/each}
  </div>
  {#if !joursVecus.length && !exauces.length}<p class="discret centre">Ton année se dessinera jour après jour.</p>{/if}
</Coque>

<style>
  .legende { display: flex; justify-content: center; gap: 22px; margin: 14px 0 0; font-size: 12px; color: var(--gris); }
  .legende span { display: flex; align-items: center; gap: 7px; }
  .trait { width: 4px; height: 14px; border-radius: 2px; background: var(--encre); }
  .losange { width: 8px; height: 8px; flex: none; background: var(--encre); transform: rotate(45deg); }
  .losange.gros { width: 12px; height: 12px; margin: 0 4px; }
  .bilan { font-size: 15px; margin: 18px 0; }
  .quand { font-size: 14px; white-space: nowrap; }
</style>
