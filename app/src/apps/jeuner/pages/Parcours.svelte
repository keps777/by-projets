<script lang="ts">
  // « Réponses » : ce que Dieu a répondu, puis l'année en 52 semaines.
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Ronde from '../composants/Ronde.svelte';
  import { jourCourt } from '../dates.ts';
  import { projets } from '../depot.ts';
  import { semaine } from '../logique.ts';
  import { onglets } from '../onglets.ts';
  import { reponses } from '../textes.ts';

  const jour = $derived(maintenantLocal().jour);
  const annee = $derived(jour.slice(0, 4));
  const tous = $derived(projets());
  const recues = $derived(reponses(tous));
  const semaines = $derived(new Set(tous.flatMap((p) => p.jeunes).filter((j) => j.rompu && j.jour.startsWith(annee)).map((j) => semaine(j.jour))));
  const cetteAnnee = $derived(recues.filter((r) => r.jour.startsWith(annee)));
</script>

<Coque titre="Ce que Dieu a répondu" surtitre="Réponses" onglets={onglets('parcours')} action={{ label: 'Écrire un merci', onclick: () => routeur.aller('/jeuner/ecrire?genre=merci') }}>
  <div class="pile">
    {#each recues as r (r.cle)}
      <a class="carte ligne" href="/jeuner/projet/{r.projet.id}">
        <i class="losange" aria-hidden="true"></i>
        <span class="corps">
          <span class="titre-carte">{r.titre}</span>
          {#if r.mot}<span class="sous mot">{r.mot}</span>{/if}
          {#if !r.entiere}<span class="sous">dans « {r.projet.intention} »</span>{/if}
        </span>
        <b class="quand">{jourCourt(r.jour)}{r.jour.startsWith(annee) ? '' : ` ${r.jour.slice(0, 4)}`}</b>
      </a>
    {:else}
      <p class="discret">Rien de noté encore. Quand une réponse vient, ouvre ton jeûne, touche la demande, puis « Réponse reçue ». Elle restera ici.</p>
    {/each}
  </div>

  <p class="rubrique etiq">Ton année {annee}</p>
  <Ronde jeunees={semaines} exaucees={cetteAnnee.map((r) => semaine(r.jour))} courante={semaine(jour)} total={cetteAnnee.length} />
  <p class="legende" aria-hidden="true"><span><i class="trait"></i>semaine de jeûne</span><span><i class="losange petit"></i>réponse reçue</span></p>
</Coque>

<style>
  .legende { display: flex; justify-content: center; gap: 22px; margin: 14px 0 0; font-size: 12px; color: var(--gris); }
  .legende span { display: flex; align-items: center; gap: 7px; }
  .trait { width: 4px; height: 14px; border-radius: 2px; background: var(--encre); }
  .losange { width: 12px; height: 12px; margin: 0 4px; flex: none; background: var(--encre); transform: rotate(45deg); }
  .losange.petit { width: 8px; height: 8px; margin: 0; }
  .mot { color: var(--encre); }
  .quand { font-size: 14px; white-space: nowrap; }
</style>
