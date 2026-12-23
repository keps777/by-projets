<script lang="ts">
  // Un objectif : où j'en suis, quand ce sera prêt, ses postes, son historique.
  import Coque from '../../commun/Coque.svelte';
  import Postes from '../composants/Postes.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import Verser from '../composants/Verser.svelte';
  import { ecrireObjectif, supprimerVersement } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { dollars } from '../logique/argent.ts';
  import { dateLongue, moisAnnee } from '../logique/dates.ts';
  import { couverture } from '../logique/objectifs.ts';
  import { phraseObjectif } from '../objectif-texte.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const o = $derived(vue.objectifs.find((x) => x.id === id));
  const r = $derived(vue.tout.reglages);
  const pret = $derived(o?.proj?.pret ?? null);
  const couverts = $derived(o ? couverture(o.postes, o.mis).filter((p) => p.couvert) : []);
  const historique = $derived(vue.tout.versements.filter((v) => v.objectif === id));
  let ajout = $state(false);
  function revenirAuRequis() {
    const fiche = vue.tout.objectifs.find((x) => x.id === id);
    if (fiche) ecrireObjectif({ ...fiche, parPaie: null });
  }
  function ajouter() { ajout = true; document.querySelector('.defile')?.scrollTo({ top: 0 }); }
</script>

{#if !o}
  <Coque titre="Objectif introuvable" retour="/finances/projets" onglets={onglets('projets')}><p class="vide">Il a peut-être été supprimé.</p></Coque>
{:else}
  <Coque titre={dollars(o.mis)} surtitre={o.nom} retour="/finances/projets" onglets={onglets('projets')}
    action={{ label: 'Mettre de côté', onclick: ajouter }}>
    <p class="vide">sur {dollars(o.cible)}{#if couverts.length}. De quoi payer : {couverts.map((p) => p.nom).join(', ')}.{/if}</p>
    {#if ajout}<Verser objectif={o} onfait={() => (ajout = false)} />{/if}
    <Postes objectif={o}>
      {#snippet milieu()}
        {#if o!.proj}<p class="alerte etat" class:retard={o!.proj.etat === 'retard' || o!.proj.etat === 'echu'}>{phraseObjectif(o!.proj)}</p>{/if}
        <div class="deux">
          <div class="carte"><span class="petit">Requis par paie</span><span class="somme">{o!.proj ? dollars(o!.proj.requis) : '—'}</span></div>
          <div class="carte"><span class="petit">Prévu par paie</span><span class="somme">{dollars(o!.aVerser)}</span></div>
        </div>
        {#if o!.parPaie !== null && o!.proj && o!.proj.supplement > 0}<button type="button" class="puce" onclick={revenirAuRequis}>Prévoir le montant requis</button>{/if}
        <p class="vide">Visé pour {moisAnnee(o!.echeance)}{pret && o!.mis < o!.cible ? ` · prêt en ${moisAnnee(pret)}` : ''}.{#if !r} Enregistre ta paie pour calculer le montant par paie.{/if}</p>
      {/snippet}
    </Postes>
    {#if historique.length || o.deja}
      <h2 class="titre-bloc">Historique</h2>
      {#each historique as v (v.id)}
        <div class="carte ligne">
          <span class="grand"><b>{v.cents > 0 ? 'Mis de côté' : 'Retiré'}</b><span class="petit">{dateLongue(v.jour)}</span></span>
          <span class="somme">{dollars(v.cents)}</span>
          <Supprimer libelle="✕" onconfirme={() => supprimerVersement(v.id)} />
        </div>
      {/each}
      {#if o.deja}<div class="carte ligne"><span class="grand"><b>Au départ</b></span><span class="somme">{dollars(o.deja)}</span></div>{/if}
    {/if}
    <p><a class="lien" href="/finances/objectif/{o.id}/modifier">Modifier l’objectif</a></p>
  </Coque>
{/if}

<style>
  .retard { color: var(--rouge); }
</style>
