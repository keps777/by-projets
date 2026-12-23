<script lang="ts">
  // Le Cahier : ce qui est sorti depuis la paie, jour par jour.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Bloc from '../composants/Bloc.svelte';
  import Segments from '../composants/Segments.svelte';
  import { brouillon, vue } from '../etat.svelte.ts';
  import { chiffres, dollars } from '../logique/argent.ts';
  import { filtrer } from '../logique/mois.ts';
  import { moisAnnee } from '../logique/dates.ts';
  import { MOIS, numero, quand } from '../logique/dates.ts';
  import { onglets } from '../onglets.ts';

  const b = $derived(vue.bilan);
  const r = $derived(vue.tout.reglages);
  const parJour = $derived(Math.round(b.prevu / 14));
  const max = $derived(Math.max(1, parJour * 1.2, ...b.jours));
  const barres = $derived(b.jours.map((c, i) => {
    const jour = ajouterJours(vue.periode.debut, i);
    const h = Math.max(6, Math.round((c / max) * 190));
    return { i, c, jour, x: 2 + i * 27.4, h, ton: jour === vue.jour ? ('ici' as const) : c ? ('clair' as const) : ('vide' as const) };
  }));
  let nombre = $state(20);
  const noms = $derived(new Map(vue.tout.enveloppes.map((e) => [e.id, e.nom])));
  let texte = $state('');
  let env = $state<string | null>(routeur.params.get('env'));
  let mois = $state(routeur.params.get('mois') ?? '');
  const moisConnus = $derived([...new Set(vue.tout.depenses.map((d) => d.jour.slice(0, 7)))]);
  const filtre = $derived(!!texte.trim() || env !== null || !!mois);
  const liste = $derived(filtrer(vue.tout.depenses, { texte, env, mois }, noms));
  const totalListe = $derived(liste.reduce((s, d) => s + d.cents, 0));
  const effacer = () => { texte = ''; env = null; mois = ''; };
  const nomEnveloppe = (id: string | null) => (id ? noms.get(id) : undefined) ?? 'Sans enveloppe';
</script>

<Coque titre={dollars(b.depense)} surtitre={r ? `Depuis la paie du ${numero(vue.periode.debut)}` : 'Les 14 derniers jours'} onglets={onglets('cahier')}
  action={{ label: 'Noter une dépense', onclick: () => { brouillon.cents = 0; brouillon.env = null; routeur.aller('/finances/noter'); } }}>
  <Segments actif="depenses" />
  {#if b.prevu}<p class="vide">sur {dollars(b.prevu)} prévus pour vivre</p>{/if}
  <svg class="dessin" viewBox="0 0 392 240" role="img" aria-label={`Dépenses par jour, ${dollars(b.depense)} en tout`}>
    {#if parJour}
      <path d="M0 {205 - (parJour / max) * 190}H388" stroke="var(--gris)" stroke-dasharray="3 5" />
      <text x="392" y={196 - (parJour / max) * 190} font-size="12" text-anchor="end" fill="var(--gris)">{chiffres(parJour - (parJour % 100))} $ par jour</text>
    {/if}
    {#each barres as x (x.i)}
      <Bloc x={x.x} y={205 - x.h} w={18} h={x.h} p={8} ton={x.ton} />
      {#if x.c}<text class="serif-titre" x={x.x + 10} y={192 - x.h} font-size="13" text-anchor="middle" fill="var(--encre)">{chiffres(x.c - (x.c % 100))}</text>{/if}
      <text x={x.x + 10} y="222" font-size="12" text-anchor="middle" fill={x.jour === vue.jour ? 'var(--encre)' : 'var(--gris)'} font-weight={x.jour === vue.jour ? 700 : 400}>{Number(x.jour.slice(8))}</text>
    {/each}
    <text x="0" y="238" font-size="12" fill="var(--gris)">{MOIS[Number(vue.periode.debut.slice(5, 7)) - 1]}</text>
  </svg>
  {#if vue.tout.depenses.length}
    <label class="bloc"><span>Chercher (libellé, enveloppe, montant)</span><input class="champ" type="search" bind:value={texte} /></label>
    <div class="filtres">
      <select class="champ" aria-label="Enveloppe" value={env ?? '*'} onchange={(e) => (env = e.currentTarget.value === '*' ? null : e.currentTarget.value)}>
        <option value="*">Toutes les enveloppes</option>
        {#each vue.tout.enveloppes as e (e.id)}<option value={e.id}>{e.nom}</option>{/each}
      </select>
      <select class="champ" aria-label="Mois" bind:value={mois}>
        <option value="">Tous les mois</option>
        {#each moisConnus as m (m)}<option value={m}>{moisAnnee(m)}</option>{/each}
      </select>
    </div>
    {#if filtre}<p class="alerte">{liste.length} dépense{liste.length > 1 ? 's' : ''} · {dollars(totalListe)} <button type="button" class="lien gris" onclick={effacer}>Tout voir</button></p>{/if}
  {/if}
  {#each liste.slice(0, nombre) as d (d.id)}
    <a class="carte ligne" href="/finances/noter/{d.id}">
      <span class="lettre" aria-hidden="true">{nomEnveloppe(d.env).charAt(0).toUpperCase()}</span>
      <span class="grand"><b>{d.libelle || nomEnveloppe(d.env)}</b><span class="petit">{quand(d.jour, vue.jour)} · {nomEnveloppe(d.env)}</span></span>
      <span class="somme">{dollars(d.cents)}</span>
    </a>
  {:else}
    <p class="vide">{filtre ? 'Rien ne correspond.' : 'Aucune dépense notée. La première prend dix secondes.'}</p>
  {/each}
  {#if liste.length > nombre}<button type="button" class="lien" onclick={() => (nombre += 40)}>Voir plus</button>{/if}
</Coque>

<style>
  .filtres { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 10px; margin-bottom: 14px; }
  .lettre { flex: none; width: 40px; height: 40px; border-radius: 12px; background: var(--cadre); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 19px; }
</style>
