<script lang="ts">
  // Un mois face au précédent.
  import Coque from '../../commun/Coque.svelte';
  import { vue } from '../etat.svelte.ts';
  import { dollars } from '../logique/argent.ts';
  import { moisAnnee, nomMois } from '../logique/dates.ts';
  import { bilanDuMois, moisApres, moisAvant, type LigneMois } from '../logique/mois.ts';
  import { onglets } from '../onglets.ts';

  let mois = $state(vue.jour.slice(0, 7));
  const b = $derived(bilanDuMois(mois, vue.tout));
  const max = $derived(Math.max(1, ...b.enveloppes.flatMap((l) => [l.avant, l.apres])));
  const vide = $derived([b.depenses, b.donne, b.misDeCote, b.revenus].every((l) => l.avant === 0));
  const ecart = (l: LigneMois) => {
    const avant = nomMois(moisAvant(mois));
    if (l.apres === l.avant) return `Comme en ${avant}`;
    return `${dollars(Math.abs(l.apres - l.avant))} de ${l.apres > l.avant ? 'plus' : 'moins'} qu’en ${avant}`;
  };
</script>

<Coque titre={dollars(b.depenses.apres)} surtitre={`Dépensé en ${moisAnnee(mois)}`} retour="/finances/parcours" onglets={onglets('parcours')}>
  <p class="vide">{vide ? `Rien de noté en ${nomMois(moisAvant(mois))} : pas encore de comparaison.` : `${ecart(b.depenses)} (${dollars(b.depenses.avant)}).`}</p>
  <div class="choix">
    <button type="button" class="puce" onclick={() => (mois = moisAvant(mois))}>‹ {nomMois(moisAvant(mois))}</button>
    <button type="button" class="puce" disabled={mois >= vue.jour.slice(0, 7)} onclick={() => (mois = moisApres(mois))}>{nomMois(moisApres(mois))} ›</button>
  </div>
  {#each b.enveloppes as l (l.id)}
    <a class="carte" href="/finances/cahier?mois={mois}&env={l.id}">
      <span class="ligne"><span class="grand"><b>{l.nom}</b></span><span class="somme">{dollars(l.apres)}</span></span>
      <span class="jauge" aria-hidden="true"><i style:width="{(l.apres / max) * 100}%"></i></span>
      <span class="jauge fine" aria-hidden="true"><i style:width="{(l.avant / max) * 100}%"></i></span>
      <span class="petit">{nomMois(moisAvant(mois))} : {dollars(l.avant)}</span>
    </a>
  {:else}
    <p class="vide">Aucune dépense sur ces deux mois.</p>
  {/each}
  <h2 class="titre-bloc">Le reste</h2>
  {#each [b.donne, b.misDeCote, b.revenus] as l (l.id)}
    <div class="carte ligne"><span class="grand"><b>{l.nom}</b><span class="petit">{nomMois(moisAvant(mois))} : {dollars(l.avant)}</span></span><span class="somme">{dollars(l.apres)}</span></div>
  {/each}
</Coque>

<style>
  .fine { height: 4px; margin-top: 4px; opacity: 0.4; }
</style>
