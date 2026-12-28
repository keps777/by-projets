<script lang="ts">
  // « Rendre grâce. » : mon année de dons, mois par mois, et ce que Dieu a fait.
  import Coque from '../../commun/Coque.svelte';
  import { MOIS, MOIS_COURTS } from '../../finances/logique/dates.ts';
  import LigneDon from '../composants/LigneDon.svelte';
  import Voir from '../composants/Voir.svelte';
  import { vue } from '../etat.svelte.ts';
  import { bilanAnnee, montantVu } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  let voir = $state(false);
  let ecart = $state(0);
  const annee = $derived(String(Number(vue.jour.slice(0, 4)) - ecart));
  const b = $derived(bilanAnnee(vue.dons, annee));
  const max = $derived(Math.max(1, ...b.mois));
  const parMois = $derived(MOIS.map((nom, i) => ({ nom, dons: vue.dons.filter((d) => d.jour.startsWith(`${annee}-${String(i + 1).padStart(2, '0')}`)) })).filter((m) => m.dons.length).reverse());
  const titreDe = (id: string) => vue.engagements.find((e) => e.id === vue.notes[id]?.engagement)?.titre ?? '';
  const temoignages = $derived([
    ...vue.dons.filter((d) => d.jour.startsWith(annee) && vue.notes[d.id]?.temoignage).map((d) => ({ cle: d.id, jour: d.jour, texte: vue.notes[d.id].temoignage!, de: d.libelle })),
    ...vue.engagements.filter((e) => e.temoignage && (e.tenu ?? e.cree).startsWith(annee)).map((e) => ({ cle: e.id, jour: e.tenu ?? e.cree, texte: e.temoignage, de: e.titre }))
  ].sort((x, y) => y.jour.localeCompare(x.jour)));
</script>

<Coque relief titre="Rendre grâce." surtitre="Mon année" onglets={onglets('annee')}>
  <div class="nav">
    <button type="button" class="puce" aria-label="Année précédente" onclick={() => ecart++}>‹</button>
    <h2>{annee}</h2>
    <button type="button" class="puce" aria-label="Année suivante" disabled={!ecart} onclick={() => ecart--}>›</button>
  </div>
  <Voir bind:voir />
  <section class="epaisse inverse" aria-label="Total de l’année">
    <p class="rubrique">Donné à Dieu · {b.nombre} don{b.nombre > 1 ? 's' : ''}</p>
    <p class="total">{montantVu(b.total, voir)}</p>
  </section>
  <dl class="filets">
    <div class="rang"><dt>Dîme</dt><dd>{montantVu(b.dime, voir)}</dd></div>
    <div class="rang"><dt>Offrandes</dt><dd>{montantVu(b.offrande, voir)}</dd></div>
    <div class="rang"><dt>Autres dons</dt><dd>{montantVu(b.autre, voir)}</dd></div>
  </dl>
  <div class="barres" role="img" aria-label="Douze mois de {annee}">
    {#each b.mois as c, i (i)}<span><i style="height: {c ? Math.max(8, (c / max) * 100) : 2}%" class:vide={!c}></i><small>{MOIS_COURTS[i].charAt(0).toUpperCase()}</small></span>{/each}
  </div>

  {#if temoignages.length}
    <h2 class="bloc-titre">Ce que Dieu a fait</h2>
    {#each temoignages as t (t.cle)}<div class="epaisse"><p class="ecriture temoin">{t.texte}</p>{#if t.de}<p class="discret">{t.de}</p>{/if}</div>{/each}
  {/if}

  {#each parMois as m (m.nom)}
    <h2 class="bloc-titre">{m.nom.charAt(0).toUpperCase() + m.nom.slice(1)}</h2>
    <div class="filets">{#each m.dons as d (d.id)}<LigneDon don={d} {voir} engagement={titreDe(d.id)} />{/each}</div>
  {/each}
  {#if !b.nombre}<p class="discret">Aucun don noté en {annee}.</p>{/if}
</Coque>

<style>
  .nav { display: flex; align-items: center; justify-content: center; gap: 24px; margin-bottom: 8px; }
  .nav .puce { min-width: 44px; min-height: 44px; border-radius: 22px; font-size: 22px; }
  .nav .puce:disabled { opacity: 0.3; }
  dl { margin: 0 0 16px; }
  dd { margin: 0; font-variant-numeric: tabular-nums; }
  .barres { display: flex; align-items: flex-end; gap: 6px; height: 110px; margin-bottom: 8px; }
  .barres span { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px; }
  .barres i { display: block; width: 100%; max-height: calc(100% - 20px); border-radius: 4px 4px 0 0; background: var(--encre); }
  .barres i.vide { background: var(--trait); }
  .barres small { font-size: 11px; color: var(--gris); }
  .temoin { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
