<script lang="ts">
  import { ajouterJours, ecartJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Cylindre from '../composants/Cylindre.svelte';
  import Demarrage from '../composants/Demarrage.svelte';
  import Raccourcis from '../composants/Raccourcis.svelte';
  import Roue from '../composants/Roue.svelte';
  import { brouillon, discretion, vue } from '../etat.svelte.ts';
  import { auDollar, dollars } from '../logique/argent.ts';
  import { dans, dateLongue, jourEtDate } from '../logique/dates.ts';
  import { donnePour, enAttente, resteADonner } from '../logique/donner.ts';
  import { echeances, clePayee } from '../logique/factures.ts';
  import { onglets } from '../onglets.ts';

  const r = $derived(vue.tout.reglages);
  const b = $derived(vue.bilan);
  const disponible = $derived(Math.max(0, auDollar(b.disponible)));
  const aDonner = $derived.by(() => {
    const p = vue.repartition;
    if (!p) return [];
    const jour = vue.periode.debut;
    return [
      { nom: 'Dîme', cents: resteADonner(p.dime, donnePour(vue.tout.dons, 'dime', jour)) },
      { nom: 'Offrandes', cents: resteADonner(p.offrande, donnePour(vue.tout.dons, 'offrande', jour)) }
    ].filter((x) => x.cents > 0);
  });
  const attente = $derived(enAttente(vue.tout.paies, vue.tout.revenus, vue.tout.dons, vue.periode.debut));
  const bientot = $derived(echeances(vue.tout.factures, vue.jour, ajouterJours(vue.jour, 4)).filter((e) => !vue.tout.payees.has(clePayee(e.facture.id, e.jour))));
  const precedente = $derived(ajouterJours(vue.periode.debut, -14));
  const aPointer = $derived(ecartJours(vue.periode.debut, vue.jour) < 4 && !vue.tout.paies.get(precedente)?.close
    && (!!vue.tout.paies.get(precedente)?.validee || vue.tout.depenses.some((d) => d.jour >= precedente && d.jour < vue.periode.debut)));
  const noter = () => { brouillon.cents = 0; brouillon.env = null; routeur.aller('/finances/noter'); };
</script>

{#if !r}
  <Demarrage />
{:else}
  <Coque titre="Tu peux dépenser" surtitre={jourEtDate(vue.jour)} onglets={onglets('jour')}
    secondaire={{ label: 'Puis-je ?', onclick: () => routeur.aller('/finances/puis-je') }}
    action={{ label: 'Noter une dépense', onclick: noter }}>
    <div class="voile"><button type="button" class="puce" aria-pressed={discretion.masque} onclick={() => discretion.basculer()}>{discretion.masque ? 'Afficher les montants' : 'Masquer'}</button></div>
    {#if vue.tout.enveloppes.length}
      <div class="roue">
        <Roue debut={vue.periode.debut} jour={vue.jour} centre={dollars(disponible)} legende="aujourd’hui"
          description={`Aujourd’hui tu peux dépenser ${dollars(disponible)}`} />
      </div>
      {#if b.disponible < 0}
        <p class="alerte">Aujourd’hui est dépassé de {dollars(-b.disponible)}. Demain se recalcule : on continue.</p>
      {/if}
      <div class="carte pourquoi">
        <p><b>{dollars(auDollar(b.parJour))} par jour</b> = {dollars(Math.max(0, b.prevu - b.depense + b.depenseDuJour))} à vivre ÷ {b.joursRestants} jour{b.joursRestants > 1 ? 's' : ''} (jusqu’au {dateLongue(vue.periode.fin)}).</p>
        {#if b.depenseDuJour}<p>Déjà noté aujourd’hui : {dollars(b.depenseDuJour)}.</p>{/if}
        <p class="petit">Prévu {dollars(b.prevu)} · dépensé {dollars(b.depense)} · reste {dollars(b.reste)}{b.demain === null ? '' : ` · demain : ${dollars(auDollar(b.demain))} par jour`}</p>
        {#if vue.entamee}<p class="petit">Première période : on part de ce qu’il te restait à l’installation.</p>{/if}
      </div>
      <Raccourcis />
      <div class="poches">
        {#each b.poches as p (p.id)}
          <a class="carte poche" href="/finances/cahier?env={p.id}">
            <Cylindre part={p.prevu > 0 ? p.reste / p.prevu : 0} />
            <span class="somme">{dollars(auDollar(p.reste))}</span>
            <span class="petit">{p.nom}</span>
          </a>
        {/each}
      </div>
    {:else}
      <a class="carte ligne" href="/finances/reglages"><span class="grand"><b>Créer mes enveloppes</b><span class="petit">Ce que tu peux dépenser en vient.</span></span><span aria-hidden="true">›</span></a>
      <Raccourcis />
    {/if}
    <p class="liens"><a class="lien" href="/finances/revenus">Autre revenu · Déplacer</a></p>

    {#each bientot as e (e.facture.id + e.jour)}
      <a class="carte ligne" href="/finances/factures"><span class="grand"><b>{e.facture.nom}</b><span class="petit">Facture {dans(e.jour, vue.jour)}</span></span><span class="somme">{dollars(e.facture.cents)}</span></a>
    {/each}
    {#if aDonner.length}
      <a class="carte ligne" href="/finances/donner">
        <span class="grand"><b>Donner d’abord</b><span class="petit">{aDonner.map((d) => d.nom).join(' et ')} de la paie du {dateLongue(vue.periode.debut)}</span></span>
        <span class="somme">{dollars(aDonner.reduce((t, d) => t + d.cents, 0))}</span>
      </a>
    {/if}
    {#if attente.length}
      <a class="carte ligne" href="/finances/donner"><span class="grand"><b>Dons en attente</b><span class="petit">{attente.length} à marquer</span></span><span class="somme">{dollars(attente.reduce((t, a) => t + a.reste, 0))}</span></a>
    {/if}
    {#if vue.tout.paies.get(vue.periode.suivante)?.validee && (vue.entamee || vue.paie?.validee)}
      <a class="carte ligne" href="/finances/paie"><span class="grand"><b>Paie répartie en avance</b><span class="petit">Celle du {dateLongue(vue.periode.suivante)}</span></span><span aria-hidden="true">›</span></a>
    {:else if vue.entamee}
      <a class="carte ligne" href="/finances/paie"><span class="grand"><b>Première répartition</b><span class="petit">{jourEtDate(vue.periode.suivante)}, {dans(vue.periode.suivante, vue.jour)}</span></span><span class="somme">{dollars(r.paie)}</span></a>
    {:else if !vue.paie?.validee}
      <a class="carte ligne alerte-carte" href="/finances/paie">
        <span class="grand"><b>Confirmer ma paie</b><span class="petit">Celle du {dateLongue(vue.periode.debut)}</span></span>
        <span class="somme">{dollars(r.paie)}</span>
      </a>
    {:else}
      <a class="carte ligne" href="/finances/paie">
        <span class="grand"><b>Paie {dans(vue.periode.suivante, vue.jour)}</b><span class="petit">{jourEtDate(vue.periode.suivante)}</span></span>
        <span class="somme">{dollars(r.paie)}</span>
      </a>
    {/if}
    {#if aPointer}
      <a class="carte ligne" href="/finances/point"><span class="grand"><b>Faire le point</b><span class="petit">Sur la paie précédente, 5 min</span></span><span aria-hidden="true">›</span></a>
    {/if}
    <p class="liens"><a class="lien gris" href="/finances/reglages">Ma paie, mes enveloppes, exporter</a></p>
  </Coque>
{/if}

<style>
  .voile { display: flex; justify-content: flex-end; margin: -10px 0 8px; }
  .roue :global(svg.dessin) { max-width: 300px; }
  .pourquoi p { margin: 0 0 4px; font-size: 15px; line-height: 1.45; }
  .poches { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 10px; }
  .poche { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 6px; }
  .poche .petit { margin: 0; text-align: center; overflow-wrap: anywhere; }
  .liens { text-align: center; margin: 0 0 8px; }
  .alerte-carte { border-color: var(--encre); }
</style>
