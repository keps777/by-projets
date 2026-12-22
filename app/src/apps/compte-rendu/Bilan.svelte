<script lang="ts">
  // La semaine et le mois : totaux, jours tenus, série, et la synthèse à partager (spec §24).
  import type { Jour } from '@core/types.ts';
  import { formaterMesures } from '@core/rapport.ts';
  import { moisDe } from '@core/dates.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { atteint, calculerPoint, calculerPoints, texteDuRapport, type PointPrepare } from '../../screens/rapports/calcul.ts';
  import { calculerJours, pctJours, ratiosDuPoint } from '../../screens/rapports/syntheses.ts';
  import { decaler, libelleMois, libellePeriode, periodeDe } from '../../screens/rapports/periodes.ts';
  import Cadre from './Cadre.svelte';
  import BilanSemaine from './BilanSemaine.svelte';
  import BilanMois from './BilanMois.svelte';
  import LeMessage from './LeMessage.svelte';
  import PourQui from './PourQui.svelte';
  import { blocTenus, joursTenus, serie } from './logique.ts';
  import { envoisEnregistres, noterEnvoi } from './envois.ts';
  import { etat, onglets } from './etat.svelte.ts';
  import { envoyer } from './partage.ts';
  import { titreSemaine } from './vue.ts';

  const auj = $derived(aujourdhui());
  const vue = $derived(routeur.params.get('onglet') === 'mois' ? 'mois' : 'semaine');
  const jourParam = $derived(routeur.params.get('jour'));
  const periode = $derived(periodeDe(vue, jourParam && /^\d{4}-\d{2}-\d{2}$/.test(jourParam) && jourParam <= auj ? jourParam : auj));
  const suivanteFuture = $derived(decaler(periode, 1).debut > auj);
  const premier = $derived(etat.premier);

  const points = $derived(calculerPoints(etat.prepares, etat.donnees, periode.debut, periode.fin));
  // Les jours d'avant la première saisie ne comptent pas, comme les jours à venir.
  const calculer = (prep: PointPrepare[], debut: Jour, fin: Jour) => calculerJours(prep, etat.donnees, debut, fin, auj).map((j) => (j.jour < premier ? { ...j, points: [], atteints: 0, comptes: 0, futur: true } : j));
  const jours = $derived(calculer(etat.prepares, periode.debut, periode.fin));
  const doitPartir = $derived(jours.filter((j) => !j.futur));
  const envois = $derived(`${doitPartir.filter((j) => etat.envoyes.has(j.jour)).length}/${doitPartir.length}`);

  const tenuLe = (pp: PointPrepare) => (j: Jour) => atteint(calculerPoint(pp, etat.donnees, j, j).ratio);
  const lignes = $derived(points.map((p, i) => {
    const ratios = ratiosDuPoint(jours, p.point.id);
    const fin = periode.fin < auj ? periode.fin : auj;
    return { p, ratios, code: p.point.code, total: p.mesures.length ? formaterMesures(p.mesures, etat.signature.langue) : '—', ...joursTenus(ratios), serie: serie(tenuLe(etat.prepares[i]), fin, premier, fin === auj) };
  }));
  const choisies = $derived(lignes.filter((l) => etat.selection.includes(l.p.point.id)));
  const autres = $derived(lignes.filter((l) => !etat.selection.includes(l.p.point.id)));
  let voirAutres = $state(false);
  const montrees = $derived(voirAutres ? [...choisies, ...autres] : choisies);
  // Le grand chiffre et le calendrier parlent des points du message.
  const duMessage = $derived(jours.map((j) => {
    const p = j.points.filter((x) => etat.selection.includes(x.point.id));
    return { ...j, points: p, atteints: p.filter((x) => atteint(x.ratio)).length, comptes: p.filter((x) => x.ratio != null).length };
  }));

  let avecTenus = $state(false);
  const synthese = $derived(texteDuRapport({ periode, nom: etat.signature.nom, langue: etat.signature.langue, points: choisies.map((l) => l.p) }));
  const bloc = $derived(avecTenus ? blocTenus(choisies, etat.signature.langue) : '');
  const texte = $derived(bloc ? `${synthese}\n\n${bloc}` : synthese);
  const deja = $derived(envoisEnregistres().find((f) => f.vue === periode.vue && f.debut === periode.debut)?.envois.at(-1)?.texte === texte);

  const noter = () => noterEnvoi(periode.vue, periode.debut, { le: new Date().toISOString(), destinataire: etat.destinataire, texte });
  async function envoyerSynthese(): Promise<void> {
    const t = texte, p = periode, destinataire = etat.destinataire;
    if (await envoyer(t, libellePeriode(p))) { noterEnvoi(p.vue, p.debut, { le: new Date().toISOString(), destinataire, texte: t }); messageOuvert = false; }
  }
  const aller = (n: number) => routeur.definir('jour', decaler(periode, n).debut);
  let messageOuvert = $state(false);
  const cta = $derived(vue === 'mois' ? (deja ? 'Mois envoyé ✓' : 'Envoyer le mois') : deja ? 'Semaine envoyée ✓' : 'Envoyer la semaine');
  const action = $derived(etat.ids.length ? { label: cta, onclick: () => void envoyerSynthese(), desactive: !choisies.length } : null);
  const lire = $derived(etat.ids.length ? { onclick: () => (messageOuvert = true), desactive: !choisies.length } : null);
  const titre = $derived(vue === 'mois' ? libelleMois(moisDe(periode.debut)) : titreSemaine(periode.debut));
</script>

<Cadre titre="Faire le point." sansTitre {action} {lire} onglets={onglets('bilan')}>
  <div class="page">
    <div class="vues" role="group" aria-label="Période">
      <button type="button" aria-pressed={vue === 'semaine'} onclick={() => routeur.definir('onglet', 'semaine')}>Semaine</button>
      <button type="button" aria-pressed={vue === 'mois'} onclick={() => routeur.definir('onglet', 'mois')}>Mois</button>
    </div>
    <div class="periode">
      <button type="button" class="fleche" aria-label="Période précédente" onclick={() => aller(-1)}>‹</button>
      <h2>{titre}</h2>
      <button type="button" class="fleche" aria-label="Période suivante" disabled={suivanteFuture} onclick={() => aller(1)}>›</button>
    </div>

    {#if !etat.ids.length}
      <p class="discret">Aucun point dans ton rapport. <a href="/reglages#points">Choisis ce que tu veux suivre</a>.</p>
    {:else}
      {#if vue === 'semaine'}
        {@const huit = Array.from({ length: 8 }, (_, i) => {
          const courante = periodeDe('semaine', auj);
          const bout = periode.debut >= decaler(courante, -7).debut ? courante : periode;
          return decaler(bout, i - 7);
        })}
        <BilanSemaine pct={pctJours(duMessage)} {envois} lignes={montrees} jours={jours.map((j) => j.jour)}
          semaines={huit.map((s) => ({ debut: s.debut, ici: s.debut === periode.debut, pct: pctJours(calculer(etat.prepares.filter((p) => etat.selection.includes(p.point.id)), s.debut, s.fin)) }))} />
      {:else}
        <BilanMois pct={pctJours(duMessage)} {envois} lignes={montrees} jours={duMessage} aujourdhui={auj} />
      {/if}

      {#if autres.length}
        <button type="button" class="autres" aria-expanded={voirAutres} onclick={() => (voirAutres = !voirAutres)}>
          <span>{autres.length} autre{autres.length > 1 ? 's' : ''} point{autres.length > 1 ? 's' : ''}, hors de ce message</span><span aria-hidden="true">{voirAutres ? '−' : '+'}</span>
        </button>
      {/if}

      <div class="options">
        <button type="button" class="puce" aria-pressed={avecTenus} aria-label="Ajouter jours tenus et séries" onclick={() => (avecTenus = !avecTenus)}>{avecTenus ? '✓' : '+'} Jours tenus et séries</button>
        <PourQui />
      </div>
    {/if}
  </div>

  <LeMessage ouvert={messageOuvert} titre={etat.destinataire} {texte} {cta} desactive={!choisies.length} onfermer={() => (messageOuvert = false)} onenvoyer={() => void envoyerSynthese()} oncopie={noter} />
</Cadre>

<style>
  .page { display: flex; flex-direction: column; gap: 14px; }
  .vues { align-self: flex-start; display: flex; gap: 4px; padding: 4px; border-radius: 16px; border: 1px solid var(--trait); }
  .vues button { min-height: 44px; min-width: 88px; border: 0; border-radius: 12px; background: none; color: var(--encre); font-size: 14px; font-weight: 700; }
  .vues button[aria-pressed='true'] { background: var(--encre); color: var(--papier); }
  .periode { display: flex; align-items: center; gap: 8px; }
  .periode h2 { flex: 1; min-width: 0; margin: 0; text-align: center; font-family: var(--sans); font-size: 15px; font-weight: 600; letter-spacing: 0; }
  .fleche { flex: none; width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--trait); background: none; font-size: 22px; color: var(--encre); }
  .fleche:disabled { opacity: 0.25; }
  .autres { display: flex; justify-content: space-between; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 0; background: none; border: 0; color: var(--gris); font-size: 14px; text-align: left; }
  .options { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; }
  .puce { min-height: 44px; border-radius: 22px; font-size: 13px; font-weight: 600; }
</style>
