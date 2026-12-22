<script lang="ts">
  import { ecartJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Cylindre from '../composants/Cylindre.svelte';
  import PaieForm from '../composants/PaieForm.svelte';
  import Roue from '../composants/Roue.svelte';
  import { brouillon, vue } from '../etat.svelte.ts';
  import { auDollar, dollars } from '../logique/argent.ts';
  import { dans, dateLongue, jourEtDate } from '../logique/dates.ts';
  import { onglets } from '../onglets.ts';

  let formulaire = $state<PaieForm>();
  const r = $derived(vue.tout.reglages);
  const b = $derived(vue.bilan);
  const disponible = $derived(Math.max(0, auDollar(b.disponible)));
  const donne = (type: 'dime' | 'offrande') => vue.tout.dons.some((d) => d.type === type && d.paie === vue.periode.debut);
  const aDonner = $derived.by(() => {
    const p = vue.repartition;
    if (!p) return [];
    return [
      ...(p.dime > 0 && !donne('dime') ? [{ nom: 'Dîme', cents: p.dime }] : []),
      ...(p.offrande > 0 && !donne('offrande') ? [{ nom: 'Offrandes', cents: p.offrande }] : [])
    ];
  });
  const noter = () => { brouillon.cents = 0; brouillon.env = null; routeur.aller('/finances/noter'); };
</script>

<Coque titre={r ? 'Tu peux dépenser' : 'Commence par ta paie.'} surtitre={jourEtDate(vue.jour)} onglets={onglets('jour')}
  secondaire={r ? { label: 'Puis-je ?', onclick: () => routeur.aller('/finances/puis-je') } : { label: 'Noter', onclick: noter }}
  action={r ? { label: 'Noter une dépense', onclick: noter } : { label: 'Commencer', onclick: () => formulaire?.enregistrer() }}>
  {#if !r}
    <p class="vide">Une paie toutes les deux semaines, partagée en enveloppes. Les dépenses se notent dès maintenant.</p>
    <PaieForm bind:this={formulaire} />
  {:else}
    {#if vue.tout.enveloppes.length}
      <Roue debut={vue.periode.debut} jour={vue.jour} centre={dollars(disponible)} legende="aujourd’hui"
        description={`Aujourd’hui tu peux dépenser ${dollars(disponible)}`} />
      {#if b.disponible < 0}
        <p class="alerte">Aujourd’hui est dépassé de {dollars(-b.disponible)}. Demain se recalcule : on continue.</p>
      {/if}
      <div class="poches">
        {#each b.poches as p (p.id)}
          <div class="carte poche">
            <Cylindre part={p.prevu > 0 ? p.reste / p.prevu : 0} />
            <span class="somme">{dollars(auDollar(p.reste))}</span>
            <span class="petit">{p.nom}</span>
          </div>
        {/each}
      </div>
    {:else}
      <a class="carte ligne" href="/finances/reglages"><span class="grand"><b>Créer mes enveloppes</b><span class="petit">Ce que tu peux dépenser en vient.</span></span><span aria-hidden="true">›</span></a>
    {/if}

    {#if aDonner.length}
      <a class="carte ligne" href="/finances/donner">
        <span class="grand"><b>Donner d’abord</b><span class="petit">{aDonner.map((d) => d.nom).join(' et ')} de la paie du {dateLongue(vue.periode.debut)}</span></span>
        <span class="somme">{dollars(aDonner.reduce((t, d) => t + d.cents, 0))}</span>
      </a>
    {/if}
    {#if !vue.paie?.validee}
      <a class="carte ligne" href="/finances/paie">
        <span class="grand"><b>Répartir ma paie</b><span class="petit">Celle du {dateLongue(vue.periode.debut)}</span></span>
        <span class="somme">{dollars(r.paie)}</span>
      </a>
    {:else}
      <a class="carte ligne" href="/finances/paie">
        <span class="grand"><b>Paie {dans(vue.periode.suivante, vue.jour)}</b><span class="petit">{jourEtDate(vue.periode.suivante)}</span></span>
        <span class="somme">{dollars(r.paie)}</span>
      </a>
    {/if}
    {#if ecartJours(vue.periode.debut, vue.jour) < 3 && !vue.paie?.validee && vue.tout.depenses.some((d) => d.jour < vue.periode.debut)}
      <a class="carte ligne" href="/finances/point"><span class="grand"><b>Faire le point</b><span class="petit">Sur la paie précédente, 5 min</span></span><span aria-hidden="true">›</span></a>
    {/if}
    <p class="liens"><a class="lien gris" href="/finances/reglages">Ma paie et mes enveloppes</a></p>
  {/if}
</Coque>

<style>
  .poches { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 10px; }
  .poche { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 6px; }
  .poche .petit { margin: 0; text-align: center; overflow-wrap: anywhere; }
  .liens { text-align: center; margin: 4px 0 0; }
</style>
