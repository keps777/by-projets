<script lang="ts">
  // Aujourd'hui (ou un jour passé) : les points, ce qui manque, à qui, le message, et un seul geste pour envoyer (spec §24).
  import { HEURE_RAPPORT_DEFAUT } from '@core/defauts.ts';
  import { formaterLivre, formaterMesures } from '@core/rapport.ts';
  import { jourDeCroisade } from '@core/croisade.ts';
  import type { Jour } from '@core/types.ts';
  import Coque from '../commun/Coque.svelte';
  import VoletSaisie from '../../screens/projets/VoletSaisie.svelte';
  import VoletSession from '../../screens/rapports/VoletSession.svelte';
  import Volet from '../../ui/Volet.svelte';
  import { dire } from '../../ui/toast.svelte.ts';
  import { magasin } from '../../data/magasin.svelte.ts';
  import { chronos } from '../../data/chronos.svelte.ts';
  import { aujourdhui, horloge, maintenantLocal } from '../../data/temps.svelte.ts';
  import { profil } from '../../data/requetes.ts';
  import { accepteLivres } from '../../data/actions/reglages.ts';
  import { basculerSuivi, croisadeConfiguree, suiviDuJour, totalSuivi } from '../../data/actions/croisade.ts';
  import { atteint, modifieDepuis, texteDuContenu, type PointCalcule } from '../../screens/rapports/calcul.ts';
  import { premierJour } from '../../screens/rapports/donnees.ts';
  import { mesuresDuPoint } from '../../screens/rapports/mesures-point.ts';
  import { enregistrerSession, type ValeurSession } from '../../screens/rapports/session.ts';
  import { libelleJourCourt, libelleJourLong } from '../../screens/rapports/periodes.ts';
  import Marque from './Marque.svelte';
  import Destinataire from './Destinataire.svelte';
  import Message from './Message.svelte';
  import { etatPoint, joursARattraper, metriquesDeSaisie } from './logique.ts';
  import { compteRenduDuJour, noterEnvoi, noterJourEnvoye } from './envois.ts';
  import { etat, onglets, quand } from './etat.svelte.ts';
  import { envoyer } from './partage.ts';
  import { chrono as formaterChrono } from '../../screens/fil/format.ts';

  let { jour }: { jour: Jour } = $props();

  const auj = $derived(aujourdhui());
  const estAujourdhui = $derived(jour === auj);
  const heure = $derived(profil()?.heure_rapport ?? HEURE_RAPPORT_DEFAUT);
  const enCours = $derived.by(() => { const [h, m] = heure.split(':').map(Number); return estAujourdhui && maintenantLocal().minutes < (h || 0) * 60 + (m || 0); });
  const c = $derived(compteRenduDuJour(etat.prepares, etat.donnees, jour, etat.selection, etat.signature));
  const tenus = $derived(c.points.filter((p) => atteint(p.ratio)).length);
  const autres = $derived(c.points.filter((p) => !etat.selection.includes(p.point.id)));
  let voirAutres = $state(false);

  // Envoi : la marque vaut pour n'importe quel rapport de ce jour (comme dans les Archives).
  const envoye = $derived(magasin.lignes.rapports.filter((r) => r.jour === jour && r.envoye_a).sort((a, b) => (a.envoye_a! < b.envoye_a! ? 1 : -1))[0]);
  const modifie = $derived(!!envoye && modifieDepuis(envoye.contenu, c.contenu));
  const ancienTexte = $derived(envoye ? texteDuContenu(envoye.contenu, etat.signature.nom, etat.signature.langue) : null);
  let ancienOuvert = $state(false);

  const envoyes = $derived(new Set(magasin.lignes.rapports.filter((r) => r.envoye_a).map((r) => r.jour)));
  const enRetard = $derived(estAujourdhui ? joursARattraper(auj, premierJour(auj), envoyes).length : 0);

  // Croisade : son bloc est dans le message ; ici, le jour et le suivi oui / non.
  const croisade = $derived(croisadeConfiguree());
  const jourCroisade = $derived(croisade ? jourDeCroisade(croisade, jour) : null);

  // Compléter un point : la même saisie que dans les Rapports.
  let edition = $state<string | null>(null);
  const pointEdition = $derived(edition ? c.points.find((p) => p.point.id === edition)?.point ?? null : null);
  const mesuresEdition = $derived(pointEdition ? mesuresDuPoint(pointEdition, etat.donnees, jour, jour) : null);
  const metriques = $derived(metriquesDeSaisie(mesuresEdition?.metriques ?? [], pointEdition?.livres ?? []));
  const pointLivres = $derived(pointEdition && accepteLivres(pointEdition) ? { id: pointEdition.id, livres: pointEdition.livres ?? [] } : null);

  function completer(x: PointCalcule): void {
    if (!x.point.projet_id) { dire('Ce point n’est lié à aucun projet : choisis-en un dans les Réglages de Luther Life.'); return; }
    if (!x.point.mesures?.length) { dire('Ce point n’a aucune mesure : choisis-les dans les Réglages de Luther Life.'); return; }
    edition = x.point.id;
  }

  // Chronos pas encore validés pour ce jour : leur temps n'est pas dans le message.
  const sessions = $derived(c.points.filter((p) => p.point.projet_id && chronos.sessions[p.point.id]?.jour === jour));
  let sessionPour = $state<string | null>(null);
  const pointSession = $derived(sessionPour ? c.points.find((p) => p.point.id === sessionPour)?.point ?? null : null);
  const mesuresSession = $derived(pointSession ? mesuresDuPoint(pointSession, etat.donnees, jour, jour) : null);
  function ouvrirSession(id: string): void { chronos.arreter(id); sessionPour = id; }
  function validerSession(autres: ValeurSession[], secondes: number): void {
    const p = pointSession, s = p && chronos.sessions[p.id];
    if (!p?.projet_id || !s) return;
    enregistrerSession(p.projet_id, s.jour, secondes, autres);
    chronos.oublier(p.id);
    sessionPour = null;
    dire(`Session ajoutée à ${p.code}`);
  }
  function annulerSession(): void { if (sessionPour) chronos.oublier(sessionPour); sessionPour = null; dire('Session annulée'); }

  async function envoyerJour(): Promise<void> {
    const instantane = c, destinataire = etat.destinataire;
    if (await envoyer(instantane.texte, libelleJourLong(jour))) noterJourEnvoye(instantane, destinataire);
  }

  const action = $derived(etat.ids.length ? {
    label: !envoye ? 'Envoyer mon compte-rendu' : modifie ? 'Renvoyer mon compte-rendu' : 'Envoyer à nouveau',
    onclick: () => void envoyerJour(),
    desactive: !c.choisis.length
  } : null);
</script>

{#snippet ligne(x: PointCalcule)}
  <li>
    <button type="button" class="point" onclick={() => completer(x)} aria-label={`Compléter ${x.point.code}`}>
      <Marque etat={etatPoint(x.ratio)} />
      <span class="corps">
        <span class="code">{x.point.code}</span>
        <span class="valeur">{x.mesures.length ? formaterMesures(x.mesures, etat.signature.langue) : '—'}</span>
        {#each x.items as it, i (i)}
          <span class="livre">{it.titre}{it.livre ? ` · ${formaterLivre(it.livre, etat.signature.langue)}` : ''}</span>
        {/each}
      </span>
      <span class="chevron" aria-hidden="true">›</span>
    </button>
  </li>
{/snippet}

<Coque titre={estAujourdhui ? 'Rendre compte.' : `Le ${libelleJourCourt(jour)}`} surtitre={libelleJourLong(jour)} retour={estAujourdhui ? null : '/compte-rendu/rattraper'}
  {action} onglets={onglets(estAujourdhui ? 'jour' : 'rattraper')}>
  <div class="page">
    <div class="etat">
      {#if etat.ids.length}<p class="resume">{enCours && !tenus ? `Journée en cours · rapport à ${heure}` : `${enCours ? 'En cours · ' : ''}${tenus} point${tenus > 1 ? 's' : ''} tenu${tenus > 1 ? 's' : ''} sur ${c.points.length}`}</p>{/if}
      {#if envoye}
        <p class="envoi" role="status">
          {modifie ? `Modifié depuis l’envoi du ${quand(envoye.envoye_a!)}` : `✓ Envoyé le ${quand(envoye.envoye_a!)}`}
          {#if modifie && ancienTexte}<button type="button" class="lien" onclick={() => (ancienOuvert = true)}>Voir l’envoi</button>{/if}
        </p>
      {/if}
      {#if enRetard}<a class="retard" href="/compte-rendu/rattraper"><span>{enRetard} jour{enRetard > 1 ? 's' : ''} à rattraper</span><span aria-hidden="true">→</span></a>{/if}
    </div>

    {#each sessions as s (s.point.id)}
      <div class="chrono">
        <span><strong>{s.point.code}</strong> · chrono {formaterChrono(chronos.secondes(s.point.id, horloge.maintenant))} pas encore compté</span>
        <button type="button" class="puce" onclick={() => ouvrirSession(s.point.id)}>{chronos.etat(s.point.id) === 'cours' ? 'Arrêter et valider' : 'Valider'}</button>
      </div>
    {/each}

    {#if !etat.ids.length}
      <p class="discret">Aucun point dans ton rapport. <a href="/reglages#points">Choisis ce que tu veux suivre</a>.</p>
    {:else}
      <Destinataire />

      <section aria-label="Les points">
        <h2 class="rubrique">Les points · touche pour compléter</h2>
        <ul class="filets">
          {#each c.choisis as x (x.point.id)}{@render ligne(x)}{/each}
        </ul>
        {#if autres.length}
          <button type="button" class="autres" aria-expanded={voirAutres} onclick={() => (voirAutres = !voirAutres)}>
            <span>{autres.length} autre{autres.length > 1 ? 's' : ''} point{autres.length > 1 ? 's' : ''}, hors de ce message</span><span aria-hidden="true">{voirAutres ? '−' : '+'}</span>
          </button>
          {#if voirAutres}
            <ul class="filets">
              {#each autres as x (x.point.id)}{@render ligne(x)}{/each}
            </ul>
          {/if}
        {/if}
      </section>

      {#if croisade && jourCroisade}
        <section aria-label="Croisade" class="croisade">
          <h2 class="rubrique">Croisade · jour {jourCroisade}/{croisade.jours}</h2>
          {#if croisade.suivi.trim()}
            {@const fait = suiviDuJour(jour)}
            <button type="button" class="puce" aria-pressed={fait} onclick={() => basculerSuivi(jour)}>{fait ? '✓ ' : ''}{croisade.suivi} · {totalSuivi(jour)}/{croisade.jours}</button>
          {/if}
        </section>
      {/if}

      {#if c.choisis.length}
        <Message texte={c.texte} oncopie={() => noterJourEnvoye(c, etat.destinataire)} />
      {:else}
        <p class="discret">Aucun point choisi.</p>
      {/if}
    {/if}
  </div>

  <!-- Les volets partagés de Luther Life, à l'encre. -->
  <div class="volets">
    <VoletSaisie ouvert={pointEdition != null} onfermer={() => (edition = null)} projetId={pointEdition?.projet_id ?? ''} {metriques} {pointLivres} {jour} aujourdhui={auj} periode={mesuresEdition?.periode ?? { debut: jour, fin: null }} />
    <VoletSession ouvert={pointSession != null} titre={pointSession ? `${pointSession.code} · ${pointSession.libelle}` : ''} secondes={pointSession ? chronos.secondes(pointSession.id, horloge.maintenant) : 0}
      metriques={mesuresSession?.metriques ?? []} onvalider={validerSession} onannuler={annulerSession} onfermer={() => (sessionPour = null)} />
    <Volet ouvert={ancienOuvert} onfermer={() => (ancienOuvert = false)} label="Texte envoyé">
      <h2>Texte envoyé</h2>
      <p class="ancien">{ancienTexte}</p>
      <button type="button" class="puce" onclick={async () => { const t = ancienTexte; if (t && await envoyer(t, libelleJourLong(jour))) { noterEnvoi('jour', jour, { le: envoye?.envoye_a ?? new Date().toISOString(), destinataire: etat.destinataire, texte: t }); ancienOuvert = false; } }}>Partager ce texte</button>
    </Volet>
  </div>
</Coque>

<style>
  .page { display: flex; flex-direction: column; gap: 24px; }
  .etat { display: flex; flex-direction: column; gap: 4px; margin-top: -8px; }
  .resume { margin: 0; color: var(--gris); font-size: 15px; }
  .envoi { margin: 0; font-size: 15px; font-weight: 600; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .envoi .lien { min-height: 44px; margin: -10px 0; font-weight: 400; }
  .retard { display: flex; justify-content: space-between; align-items: center; min-height: 48px; border-top: 1px solid var(--trait); border-bottom: 1px solid var(--trait); margin-top: 8px; font-weight: 600; font-size: 15px; color: var(--encre); text-decoration: none; }
  .chrono { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14px; }
  .chrono .puce { min-height: 44px; border-radius: 22px; flex: none; }
  h2.rubrique { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; margin: 0 0 4px; }
  ul { list-style: none; margin: 0; padding: 0; }
  .point { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 60px; padding: 10px 0; background: none; border: 0; text-align: left; color: var(--encre); }
  .autres { display: flex; justify-content: space-between; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 0; background: none; border: 0; border-top: 1px solid var(--trait); color: var(--gris); font-size: 14px; text-align: left; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .code { font-weight: 700; font-size: 15px; }
  .valeur { font-size: 14px; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
  .livre { font-size: 13px; color: var(--gris); overflow-wrap: anywhere; }
  .chevron { flex: none; color: var(--gris); font-size: 20px; }
  .croisade { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
  .croisade .puce { min-height: 44px; border-radius: 22px; }
  .volets { display: contents; --c: var(--encre); --c-sur: var(--papier); --c-encre: var(--encre); --c-fond: var(--cadre); }
  .ancien { margin: 0; font-size: 14px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
</style>
