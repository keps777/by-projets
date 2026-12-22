<script lang="ts">
  // La semaine et le mois : totaux, jours tenus, série, et la synthèse à partager (spec §24).
  import type { Jour } from '@core/types.ts';
  import { formaterMesures } from '@core/rapport.ts';
  import Coque from '../commun/Coque.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { atteint, calculerPoint, calculerPoints, texteDuRapport, type PointPrepare } from '../../screens/rapports/calcul.ts';
  import { premierJour } from '../../screens/rapports/donnees.ts';
  import { calculerJours, formatPct, pctJours, ratiosDuPoint } from '../../screens/rapports/syntheses.ts';
  import { decaler, libellePeriode, periodeDe } from '../../screens/rapports/periodes.ts';
  import Destinataire from './Destinataire.svelte';
  import Message from './Message.svelte';
  import { blocTenus, joursTenus, serie } from './logique.ts';
  import { noterEnvoi } from './envois.ts';
  import { etat, onglets } from './etat.svelte.ts';
  import { envoyer } from './partage.ts';

  const auj = $derived(aujourdhui());
  const vue = $derived(routeur.params.get('onglet') === 'mois' ? 'mois' : 'semaine');
  const jourParam = $derived(routeur.params.get('jour'));
  const periode = $derived(periodeDe(vue, jourParam && /^\d{4}-\d{2}-\d{2}$/.test(jourParam) && jourParam <= auj ? jourParam : auj));
  const suivanteFuture = $derived(decaler(periode, 1).debut > auj);
  const premier = $derived(premierJour(auj));

  const points = $derived(calculerPoints(etat.prepares, etat.donnees, periode.debut, periode.fin));
  // Les jours d'avant la première saisie ne comptent pas, comme les jours à venir.
  const jours = $derived(calculerJours(etat.prepares, etat.donnees, periode.debut, periode.fin, auj).map((j) => (j.jour < premier ? { ...j, points: [], atteints: 0, comptes: 0, futur: true } : j)));

  const tenuLe = (pp: PointPrepare) => (j: Jour) => atteint(calculerPoint(pp, etat.donnees, j, j).ratio);
  const lignes = $derived(points.map((p, i) => {
    const ratios = ratiosDuPoint(jours, p.point.id);
    const fin = periode.fin < auj ? periode.fin : auj;
    return { p, ratios, code: p.point.code, ...joursTenus(ratios), serie: serie(tenuLe(etat.prepares[i]), fin, premier, fin === auj) };
  }));

  let avecTenus = $state(false);
  const choisies = $derived(lignes.filter((l) => etat.selection.includes(l.p.point.id)));
  const synthese = $derived(texteDuRapport({ periode, nom: etat.signature.nom, langue: etat.signature.langue, points: choisies.map((l) => l.p) }));
  const bloc = $derived(avecTenus ? blocTenus(choisies, etat.signature.langue) : '');
  const texte = $derived(bloc ? `${synthese}\n\n${bloc}` : synthese);

  const noter = () => noterEnvoi(periode.vue, periode.debut, { le: new Date().toISOString(), destinataire: etat.destinataire, texte });
  async function envoyerSynthese(): Promise<void> {
    const t = texte, p = periode, destinataire = etat.destinataire;
    if (await envoyer(t, libellePeriode(p))) noterEnvoi(p.vue, p.debut, { le: new Date().toISOString(), destinataire, texte: t });
  }
  const aller = (n: number) => routeur.definir('jour', decaler(periode, n).debut);
  const action = $derived(etat.ids.length ? { label: vue === 'mois' ? 'Envoyer le mois' : 'Envoyer la semaine', onclick: () => void envoyerSynthese(), desactive: !choisies.length } : null);
</script>

<Coque titre="Faire le point." {action} onglets={onglets('bilan')}>
  <div class="page">
    <div class="tete">
      <div class="puces" role="group" aria-label="Période">
        <button type="button" class="puce" aria-pressed={vue === 'semaine'} onclick={() => routeur.definir('onglet', 'semaine')}>Semaine</button>
        <button type="button" class="puce" aria-pressed={vue === 'mois'} onclick={() => routeur.definir('onglet', 'mois')}>Mois</button>
      </div>
      <div class="periode">
        <button type="button" class="fleche" aria-label="Période précédente" onclick={() => aller(-1)}>‹</button>
        <span class="libelle">{libellePeriode(periode)}<span class="discret">{formatPct(pctJours(jours))} des points tenus</span></span>
        <button type="button" class="fleche" aria-label="Période suivante" disabled={suivanteFuture} onclick={() => aller(1)}>›</button>
      </div>
    </div>

    <section aria-label="Totaux par point">
      <ul class="filets">
        {#each lignes as l (l.p.point.id)}
          <li aria-label={l.code}>
            <div class="rangee">
              <span class="code">{l.code}</span>
              <span class="tenus">{l.comptes ? `${l.tenus}/${l.comptes} j` : '—'}{l.serie > 1 ? ` · série ${l.serie}` : ''}</span>
            </div>
            <span class="valeur">{l.p.mesures.length ? formaterMesures(l.p.mesures, etat.signature.langue) : '—'}</span>
            <span class="bande" aria-hidden="true">
              {#each l.ratios as r, i (i)}<span class={r == null ? 'vide' : r >= 1 ? 'tenu' : r > 0 ? 'commence' : 'rien'}></span>{/each}
            </span>
          </li>
        {/each}
      </ul>
    </section>

    <Destinataire />
    <button type="button" class="puce option" aria-pressed={avecTenus} onclick={() => (avecTenus = !avecTenus)}>Ajouter jours tenus et séries</button>
    {#if choisies.length}<Message {texte} oncopie={noter} />{/if}
  </div>
</Coque>

<style>
  .page { display: flex; flex-direction: column; gap: 24px; }
  .tete { display: flex; flex-direction: column; gap: 8px; }
  .puces { display: flex; gap: 8px; }
  .puce { min-height: 44px; border-radius: 22px; }
  .option { align-self: flex-start; }
  .periode { display: flex; align-items: center; gap: 8px; }
  .fleche { flex: none; width: 44px; height: 44px; background: none; border: 0; font-size: 26px; color: var(--encre); }
  .fleche:disabled { opacity: 0.25; }
  .libelle { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; text-align: center; font-weight: 600; font-size: 15px; }
  .libelle .discret { font-weight: 400; font-size: 13px; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; flex-direction: column; gap: 4px; padding: 12px 0; }
  .rangee { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
  .code { font-weight: 700; font-size: 15px; }
  .tenus { font-size: 13px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .valeur { font-size: 14px; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
  .bande { display: flex; gap: 2px; height: 8px; align-items: flex-end; margin-top: 2px; }
  .bande span { flex: 1; min-width: 0; border-radius: 1px; }
  .bande .tenu { height: 8px; background: var(--encre); }
  .bande .commence { height: 5px; background: var(--gris); }
  .bande .rien { height: 2px; background: var(--gris); }
  .bande .vide { height: 2px; background: var(--trait); }
</style>
