<script lang="ts">
  // Ce qui arrive sur quatre semaines : paies, factures, dons, et le solde prévu.
  import { ajouterJours, lundiDe } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Courbe from '../composants/Courbe.svelte';
  import Segments from '../composants/Segments.svelte';
  import { vue } from '../etat.svelte.ts';
  import { chiffres, dollars } from '../logique/argent.ts';
  import { evenements, projection, type Evenement } from '../logique/calendrier.ts';
  import { dans, dateLongue, jourEtDate, numero } from '../logique/dates.ts';
  import { paiesEntre } from '../logique/paie.ts';
  import { onglets } from '../onglets.ts';

  const t = $derived(vue.tout);
  const de = $derived(lundiDe(vue.jour));
  const fin = $derived(ajouterJours(de, 27));
  const l = $derived(evenements(t.reglages, t.paies, t.factures, t.payees, t.dons, de, fin));
  const cases = $derived(Array.from({ length: 28 }, (_, i) => {
    const jour = ajouterJours(de, i);
    const la = l.filter((e) => e.jour === jour);
    return { jour, evenements: la, total: la.reduce((s, e) => s + e.cents, 0), paie: la.some((e) => e.type === 'paie') };
  }));
  const court = (e: Evenement) => ({ paie: 'paie', dime: 'dîme', offrande: 'offr.', facture: e.nom.length > 6 ? e.nom.slice(0, 5) + '.' : e.nom })[e.type];
  const prochain = $derived(l.find((e) => e.cents < 0 && !e.fait && e.jour >= vue.jour));
  const solde = $derived(t.soldes.at(-1));
  const futur = $derived.by(() => {
    const r = t.reglages;
    if (!solde) return null;
    const b = vue.bilan;
    const parPaie = t.enveloppes.reduce((s, e) => s + e.parPaie, 0);
    const objectifs = vue.objectifs.reduce((s, o) => s + o.aVerser, 0);
    const jours = new Set(r ? paiesEntre(r.ref, vue.depuis, fin) : []);
    return projection(solde.courant, l, vue.jour, fin, (j) =>
      (j <= vue.periode.fin ? Math.round(Math.max(0, b.reste) / b.joursRestants) : Math.round(parPaie / 14)) + (jours.has(j) ? objectifs : 0));
  });
  const annonce = $derived(cases.filter((c) => c.evenements.length).map((c) => `${dateLongue(c.jour)} : ${c.evenements.map((e) => `${e.nom} ${dollars(Math.abs(e.cents))}`).join(', ')}`).join(' ; '));
</script>

<Coque titre="Ce qui arrive" surtitre="Quatre semaines" onglets={onglets('cahier')}
  action={{ label: 'Ajouter une facture', onclick: () => routeur.aller('/finances/factures?nouvelle=1') }}>
  <Segments actif="calendrier" />
  <div class="grille" role="img" aria-label={annonce || 'Rien de prévu sur quatre semaines'}>
    {#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as j, i (i)}<span class="tete">{j}</span>{/each}
    {#each cases as c (c.jour)}
      <div class="case" class:passe={c.jour < vue.jour} class:ici={c.jour === vue.jour} class:paie={c.paie} class:plein={c.evenements.length > 0}>
        <span class="num">{numero(c.jour)}</span>
        {#if c.evenements.length}
          <b>{c.total > 0 ? '+' : '−'}{chiffres(Math.abs(c.total) - (Math.abs(c.total) % 100))}</b>
          <span class="nom">{court(c.evenements[0])}{c.evenements.length > 1 ? ' +' + (c.evenements.length - 1) : ''}</span>
        {/if}
      </div>
    {/each}
  </div>
  {#if futur && solde}
    <Courbe points={futur.points} plusBas={futur.plusBas} />
    <p class="vide">Solde prévu d’après ton solde du {dateLongue(solde.jour)}, si tu suis ta répartition.</p>
  {:else}
    <p class="vide"><a class="lien" href="/finances/soldes">Saisir mon solde</a> pour voir le point le plus bas à venir.</p>
  {/if}
  {#if prochain}
    <div class="carte ligne">
      <span class="grand"><b>{prochain.nom}</b><span class="petit">{jourEtDate(prochain.jour)} · {dans(prochain.jour, vue.jour)}</span></span>
      <span class="somme">{chiffres(-prochain.cents)} $</span>
    </div>
  {/if}
  <a class="carte ligne" href="/finances/factures"><span class="grand"><b>Mes factures</b><span class="petit">{t.factures.length ? 'Les marquer payées, les corriger' : 'Aucune pour l’instant'}</span></span><span aria-hidden="true">›</span></a>
</Coque>

<style>
  .grille { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; margin-bottom: 18px; }
  .tete { text-align: center; font-size: 12px; color: var(--gris); }
  .case { height: 66px; border-radius: 10px; background: var(--carte-papier); box-shadow: 0 4px 0 var(--cadre); display: flex; flex-direction: column; align-items: center; padding-top: 5px; overflow: hidden; border: 1px solid transparent; }
  .num { font-family: var(--serif); font-size: 16px; }
  .case b { font-size: 12px; margin-top: 4px; }
  .nom { font-size: 10px; max-width: 100%; white-space: nowrap; overflow: hidden; }
  .passe { opacity: 0.45; }
  .plein { border-color: var(--sombre); }
  .paie { background: var(--encre); color: var(--papier); }
  .ici { background: var(--rouge); color: var(--papier); opacity: 1; }
</style>
