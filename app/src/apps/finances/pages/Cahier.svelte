<script lang="ts">
  // Le Cahier : ce qui est sorti depuis la paie, jour par jour.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Bloc from '../composants/Bloc.svelte';
  import Segments from '../composants/Segments.svelte';
  import { brouillon, vue } from '../etat.svelte.ts';
  import { chiffres, dollars } from '../logique/argent.ts';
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
      {#if x.c}<text class="serif-titre" x={x.x + 10} y={192 - x.h} font-size="13" text-anchor="middle" fill="var(--encre)">{Math.round(x.c / 100)}</text>{/if}
      <text x={x.x + 10} y="222" font-size="12" text-anchor="middle" fill={x.jour === vue.jour ? 'var(--encre)' : 'var(--gris)'} font-weight={x.jour === vue.jour ? 700 : 400}>{Number(x.jour.slice(8))}</text>
    {/each}
    <text x="0" y="238" font-size="12" fill="var(--gris)">{MOIS[Number(vue.periode.debut.slice(5, 7)) - 1]}</text>
  </svg>
  {#each vue.tout.depenses.slice(0, nombre) as d (d.id)}
    <a class="carte ligne" href="/finances/noter/{d.id}">
      <span class="lettre" aria-hidden="true">{nomEnveloppe(d.env).charAt(0).toUpperCase()}</span>
      <span class="grand"><b>{d.libelle || nomEnveloppe(d.env)}</b><span class="petit">{quand(d.jour, vue.jour)} · {nomEnveloppe(d.env)}</span></span>
      <span class="somme">{dollars(d.cents)}</span>
    </a>
  {:else}
    <p class="vide">Aucune dépense notée. La première prend dix secondes.</p>
  {/each}
  {#if vue.tout.depenses.length > nombre}<button type="button" class="lien" onclick={() => (nombre += 40)}>Voir plus</button>{/if}
</Coque>

<style>
  .lettre { flex: none; width: 40px; height: 40px; border-radius: 12px; background: var(--cadre); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 19px; }
</style>
