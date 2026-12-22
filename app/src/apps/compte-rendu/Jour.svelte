<script lang="ts">
  // Aujourd'hui (ou un jour passé) : les points en ronde, ce qui manque, à qui, et un seul geste pour envoyer (spec §24).
  import { HEURE_RAPPORT_DEFAUT } from '@core/defauts.ts';
  import { ajouterJours } from '@core/dates.ts';
  import { formaterLivre, formaterMesures } from '@core/rapport.ts';
  import { jourDeCroisade } from '@core/croisade.ts';
  import type { Jour } from '@core/types.ts';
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
  import { atteint, calculerPoint, modifieDepuis, texteDuContenu, type PointCalcule } from '../../screens/rapports/calcul.ts';
  import { mesuresDuPoint } from '../../screens/rapports/mesures-point.ts';
  import { enregistrerSession, type ValeurSession } from '../../screens/rapports/session.ts';
  import { libelleJourCourt, libelleJourLong } from '../../screens/rapports/periodes.ts';
  import { chrono as formaterChrono } from '../../screens/fil/format.ts';
  import Cadre from './Cadre.svelte';
  import Constellation from './Constellation.svelte';
  import Fanion from './Fanion.svelte';
  import LeMessage from './LeMessage.svelte';
  import Parti from './Parti.svelte';
  import PourQui from './PourQui.svelte';
  import SaisieRapide from './SaisieRapide.svelte';
  import { etatPoint, LIBELLE_ETAT, metriquesDeSaisie } from './logique.ts';
  import { compteRenduDuJour, noterEnvoi, noterJourEnvoye } from './envois.ts';
  import { etat, heureDe, onglets, quand } from './etat.svelte.ts';
  import { envoyer } from './partage.ts';
  import { estRapide, prochain } from './saisie.ts';
  import { bandeEnvois, serieEnvois, valeurCourte } from './vue.ts';

  let { jour }: { jour: Jour } = $props();

  const auj = $derived(aujourdhui());
  const estAujourdhui = $derived(jour === auj);
  const heure = $derived(profil()?.heure_rapport ?? HEURE_RAPPORT_DEFAUT);
  const enCours = $derived.by(() => { const [h, m] = heure.split(':').map(Number); return estAujourdhui && maintenantLocal().minutes < (h || 0) * 60 + (m || 0); });
  const c = $derived(compteRenduDuJour(etat.prepares, etat.donnees, jour, etat.selection, etat.signature));
  const tenus = $derived(c.choisis.filter((p) => atteint(p.ratio)).length);
  const autres = $derived(c.points.filter((p) => !etat.selection.includes(p.point.id)));

  // Envoi : la marque vaut pour n'importe quel rapport de ce jour (comme dans les Archives).
  const envoye = $derived(magasin.lignes.rapports.filter((r) => r.jour === jour && r.envoye_a).sort((a, b) => (a.envoye_a! < b.envoye_a! ? 1 : -1))[0]);
  const modifie = $derived(!!envoye && modifieDepuis(envoye.contenu, c.contenu));
  const ancienTexte = $derived(envoye ? texteDuContenu(envoye.contenu, etat.signature.nom, etat.signature.langue) : null);
  let ancienOuvert = $state(false);

  const dateLongue = $derived(libelleJourLong(jour).replace(/ \d{4}$/, ''));
  const surtitre = $derived.by(() => {
    const date = estAujourdhui ? dateLongue.split(' ').slice(0, 2).join(' ') : dateLongue;
    if (modifie) return `${date} · à renvoyer`;
    if (envoye) return `${date} · envoyé ${estAujourdhui ? `à ${heureDe(envoye.envoye_a!)}` : `le ${quand(envoye.envoye_a!)}`}`;
    if (!estAujourdhui) return `${date} · pas envoyé`;
    return enCours ? `${date} · en cours jusqu’à ${heure}` : `${date} · à envoyer`;
  });

  const serie = $derived(serieEnvois(etat.envoyes, auj, etat.premier));
  const bande = $derived(bandeEnvois(etat.envoyes, auj, etat.premier));
  const encore = $derived(estAujourdhui ? [] : etat.retards.filter((j) => j !== jour));

  // Croisade : son bloc est dans le message ; ici, le jour et le suivi oui / non.
  const croisade = $derived(croisadeConfiguree());
  const jourCroisade = $derived(croisade ? jourDeCroisade(croisade, jour) : null);

  const detail = (x: PointCalcule) => [
    x.mesures.length ? formaterMesures(x.mesures, etat.signature.langue) : 'sans mesure',
    ...x.items.map((it) => `${it.titre}${it.livre ? ` ${formaterLivre(it.livre, etat.signature.langue)}` : ''}`),
    LIBELLE_ETAT[etatPoint(x.ratio)]
  ].join(', ');
  const ronds = $derived(c.choisis.map((x) => ({ id: x.point.id, code: x.point.code, libelle: x.point.libelle, ratio: x.ratio, valeur: valeurCourte(x.mesures, etat.signature.langue), detail: detail(x) })));

  // Compléter un point : la saisie rapide, et la saisie complète des Rapports.
  let edition = $state<string | null>(null);
  let complet = $state<string | null>(null);
  let horsOuvert = $state(false);
  const trouver = (id: string | null) => (id ? c.points.find((p) => p.point.id === id) ?? null : null);
  const pointEdition = $derived(trouver(edition));
  const pointComplet = $derived(trouver(complet)?.point ?? null);
  const mesuresEdition = $derived(pointEdition ? mesuresDuPoint(pointEdition.point, etat.donnees, jour, jour) : null);
  const mesuresCompletes = $derived(pointComplet ? mesuresDuPoint(pointComplet, etat.donnees, jour, jour) : null);
  const metriques = $derived(metriquesDeSaisie(mesuresCompletes?.metriques ?? [], pointComplet?.livres ?? []));
  const pointLivres = $derived(pointComplet && accepteLivres(pointComplet) ? { id: pointComplet.id, livres: pointComplet.livres ?? [] } : null);
  const hier = $derived.by(() => {
    const pp = etat.prepares.find((p) => p.point.id === edition);
    if (!pp) return '';
    const veille = ajouterJours(jour, -1);
    return valeurCourte(calculerPoint(pp, etat.donnees, veille, veille).mesures, etat.signature.langue);
  });
  const suivant = $derived(edition && etat.selection.includes(edition) ? prochain(c.choisis.filter((p) => p.point.projet_id && p.point.mesures.length).map((p) => ({ id: p.point.id, ratio: p.ratio, code: p.point.code })), edition) : null);

  function completer(id: string): void {
    const x = trouver(id);
    if (!x) return;
    if (!x.point.projet_id) { dire('Ce point n’est lié à aucun projet : choisis-en un dans les Réglages de Luther Life.'); return; }
    if (!x.point.mesures?.length) { dire('Ce point n’a aucune mesure : choisis-les dans les Réglages de Luther Life.'); return; }
    horsOuvert = false;
    // Rien à régler d'un doigt (note, heure, référence…) : la saisie complète s'ouvre directement.
    if (mesuresDuPoint(x.point, etat.donnees, jour, jour).metriques.some((m) => estRapide(m.type)) || sessions.some((s) => s.point.id === id)) edition = id;
    else complet = id;
  }

  // Chronos pas encore validés pour ce jour : leur temps n'est pas dans le message.
  const sessions = $derived(c.points.filter((p) => p.point.projet_id && chronos.sessions[p.point.id]?.jour === jour));
  const texteChrono = (id: string) => formaterChrono(chronos.secondes(id, horloge.maintenant));
  const chronoEdition = $derived(edition && sessions.some((s) => s.point.id === edition) ? { texte: texteChrono(edition), enCours: chronos.etat(edition) === 'cours' } : null);
  let sessionPour = $state<string | null>(null);
  const pointSession = $derived(trouver(sessionPour)?.point ?? null);
  const mesuresSession = $derived(pointSession ? mesuresDuPoint(pointSession, etat.donnees, jour, jour) : null);
  function ouvrirSession(id: string): void { chronos.arreter(id); edition = null; sessionPour = id; }
  function validerSession(autresValeurs: ValeurSession[], secondes: number): void {
    const p = pointSession, s = p && chronos.sessions[p.id];
    if (!p?.projet_id || !s) return;
    enregistrerSession(p.projet_id, s.jour, secondes, autresValeurs);
    chronos.oublier(p.id);
    sessionPour = null;
    dire(`Session ajoutée à ${p.code}`);
  }
  function annulerSession(): void { if (sessionPour) chronos.oublier(sessionPour); sessionPour = null; dire('Session annulée'); }

  // Envoyer : partagé ou copié, le jour est marqué et l'écran « Parti » le confirme.
  let messageOuvert = $state(false);
  let parti = $state<{ copie: boolean; destinataire: string; heure: string } | null>(null);
  async function envoyerJour(): Promise<void> {
    const instantane = c, destinataire = etat.destinataire;
    const comment = await envoyer(instantane.texte, libelleJourLong(jour), true);
    if (!comment) return;
    const le = new Date().toISOString();
    noterJourEnvoye(instantane, destinataire, le);
    messageOuvert = false;
    parti = { copie: comment === 'copie', destinataire, heure: heureDe(le) };
  }

  const cta = $derived(!envoye ? 'Envoyer mon compte-rendu' : modifie ? 'Renvoyer mon compte-rendu' : 'Envoyer à nouveau');
  const action = $derived(etat.ids.length ? { label: cta, onclick: () => void envoyerJour(), desactive: !c.choisis.length } : null);
  const lire = $derived(etat.ids.length ? { onclick: () => (messageOuvert = true), desactive: !c.choisis.length } : null);
</script>

{#snippet coins()}
  <span class="gauche">
    {#each sessions as s (s.point.id)}
      <button type="button" class="pilule fort" aria-label="{s.point.code} : chrono {texteChrono(s.point.id)} pas encore compté" onclick={() => completer(s.point.id)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="13" r="8" /><path d="M12 13V9M9 2h6" /></svg>
        {s.point.code} {texteChrono(s.point.id)} à compter
      </button>
    {/each}
    {#if modifie && ancienTexte}<button type="button" class="pilule fort" onclick={() => (ancienOuvert = true)}>Voir l’envoi</button>{/if}
  </span>
  {#if autres.length}<button type="button" class="pilule droite" aria-haspopup="dialog" onclick={() => (horsOuvert = true)}>+{autres.length} hors message</button>{/if}
{/snippet}

<Cadre titre={estAujourdhui ? 'Rendre compte.' : `Le ${libelleJourCourt(jour)}`} {surtitre} retour={estAujourdhui ? null : '/compte-rendu/rattraper'}
  {action} {lire} onglets={onglets(estAujourdhui ? 'jour' : 'rattraper')}>
  <div class="page">
    {#if !etat.ids.length}
      <p class="discret">Aucun point dans ton rapport. <a href="/reglages#points">Choisis ce que tu veux suivre</a>.</p>
    {:else}
      <PourQui />
      <section aria-label="Les points">
        <Constellation points={ronds} {tenus} statut={modifie ? 'Modifié' : envoye ? 'Envoyé ✓' : ''} ouvert={edition} onouvrir={completer} {coins} />
      </section>

      {#if croisade && jourCroisade}
        {@const fait = suiviDuJour(jour)}
        <section class="carte croisade" aria-label="Croisade">
          <div class="avance">
            <h2>Croisade · jour {jourCroisade}/{croisade.jours}</h2>
            <div class="crans" aria-hidden="true">
              {#each Array(croisade.jours) as _, i (i)}<span class:fait={i < jourCroisade} class:ici={i === jourCroisade - 1}></span>{/each}
            </div>
          </div>
          {#if croisade.suivi.trim()}
            <button type="button" class="suivi" aria-pressed={fait} aria-label="{croisade.suivi} · {totalSuivi(jour)}/{croisade.jours}" onclick={() => basculerSuivi(jour)}>
              <span>{fait ? '✓ ' : ''}{croisade.suivi}</span><small>{totalSuivi(jour)}/{croisade.jours}</small>
            </button>
          {/if}
        </section>
      {/if}

      {#if estAujourdhui}
        <a class="carte serie" href="/compte-rendu/rattraper" aria-label="Série : {serie} soir{serie > 1 ? 's' : ''} d’affilée. Rattraper">
          <span class="compte"><span class="nombre">{serie}</span><span class="mot">soir{serie > 1 ? 's' : ''}<br />d’affilée</span></span>
          <span class="bande" aria-hidden="true">
            {#each bande as j (j.jour)}<Fanion etat={j.etat} repere={j.jour === auj} />{/each}
          </span>
          <span class="chevron" aria-hidden="true">›</span>
        </a>
      {:else if encore.length}
        <div class="carte encore">
          <span>Encore à envoyer</span>
          <span class="liste">
            {#each encore.slice(0, 5).reverse() as j (j)}
              <a href="/compte-rendu/jour/{j}" aria-label={libelleJourLong(j)}><Fanion w={30} h={42} etat="manque" texte={String(Number(j.slice(8)))} /></a>
            {/each}
          </span>
        </div>
      {/if}
    {/if}
  </div>

  <!-- Les volets : saisie rapide, puis les volets partagés de Luther Life, à l'encre. -->
  <div class="volets">
    <SaisieRapide ouvert={pointEdition != null} point={pointEdition} metriques={mesuresEdition?.metriques ?? []} {jour} {hier} chrono={chronoEdition} suivant={suivant?.code ?? null}
      onfermer={() => (edition = null)} onsuivant={() => (edition = suivant?.id ?? null)} ontout={() => { complet = edition; edition = null; }} onchrono={() => { if (edition) ouvrirSession(edition); }} />
    <VoletSaisie ouvert={pointComplet != null} onfermer={() => (complet = null)} projetId={pointComplet?.projet_id ?? ''} {metriques} {pointLivres} {jour} aujourdhui={auj} periode={mesuresCompletes?.periode ?? { debut: jour, fin: null }} />
    <VoletSession ouvert={pointSession != null} titre={pointSession ? `${pointSession.code} · ${pointSession.libelle}` : ''} secondes={pointSession ? chronos.secondes(pointSession.id, horloge.maintenant) : 0}
      metriques={mesuresSession?.metriques ?? []} onvalider={validerSession} onannuler={annulerSession} onfermer={() => (sessionPour = null)} />
    <Volet ouvert={horsOuvert} onfermer={() => (horsOuvert = false)} label="Hors du message">
      <h2>Hors du message</h2>
      <div class="hors">
        {#each autres as x (x.point.id)}
          <button type="button" class:tenu={atteint(x.ratio)} aria-label="Compléter {x.point.code} : {x.point.libelle}, {detail(x)}" onclick={() => completer(x.point.id)}>
            <span class="v">{valeurCourte(x.mesures, etat.signature.langue)}</span><span class="code">{x.point.code}</span><span aria-hidden="true">+</span>
          </button>
        {/each}
      </div>
    </Volet>
    <Volet ouvert={ancienOuvert} onfermer={() => (ancienOuvert = false)} label="Texte envoyé">
      <h2>Texte envoyé</h2>
      <p class="ancien">{ancienTexte}</p>
      <button type="button" class="puce" onclick={async () => { const t = ancienTexte; if (t && await envoyer(t, libelleJourLong(jour))) { noterEnvoi('jour', jour, { le: envoye?.envoye_a ?? new Date().toISOString(), destinataire: etat.destinataire, texte: t }); ancienOuvert = false; } }}>Partager ce texte</button>
    </Volet>
    <LeMessage ouvert={messageOuvert} titre={etat.destinataire} texte={c.texte} {cta} desactive={!c.choisis.length}
      onfermer={() => (messageOuvert = false)} onenvoyer={() => void envoyerJour()} oncopie={() => noterJourEnvoye(c, etat.destinataire)} />
    {#if parti}
      <Parti copie={parti.copie} destinataire={parti.destinataire} heure={parti.heure} {tenus} total={c.choisis.length} {serie} {bande} reste={estAujourdhui ? 0 : encore.length}
        onfermer={() => (parti = null)} onrenvoyer={() => { parti = null; void envoyerJour(); }} />
    {/if}
  </div>
</Cadre>

<style>
  .page { display: flex; flex-direction: column; gap: 12px; margin-top: -8px; }
  .gauche { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-width: 0; }
  .droite { margin-left: auto; }
  .pilule { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px; border-radius: 22px; border: 1px solid var(--trait); background: var(--carte-papier); color: var(--encre); font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .fort { border-color: var(--encre); }
  .carte { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px 10px 16px; border: 1px solid var(--trait); border-radius: 16px; background: var(--carte-papier); color: var(--encre); }
  .avance { flex: 1; min-width: 0; }
  .avance h2 { font-family: var(--sans); font-size: 14px; font-weight: 600; letter-spacing: 0; margin: 0 0 8px; }
  .crans { display: flex; align-items: flex-end; gap: 1px; height: 12px; }
  .crans span { flex: 1; min-width: 0; height: 8px; border-radius: 2px; background: var(--trait); }
  .crans .fait { background: var(--encre); }
  .crans .ici { height: 12px; }
  .suivi { flex: none; max-width: 52%; min-height: 44px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4px 12px; border-radius: 22px; border: 1px solid var(--gris); background: none; color: var(--encre); font-size: 13px; font-weight: 600; line-height: 1.2; }
  .suivi small { font-size: 11px; font-weight: 500; }
  .suivi[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .serie { text-decoration: none; padding-right: 10px; }
  .compte { display: flex; align-items: center; gap: 8px; }
  .nombre { font-family: var(--serif); font-size: 34px; line-height: 1; }
  .mot { font-size: 12px; line-height: 1.25; color: var(--gris); }
  .bande { display: flex; gap: 2px; margin-left: auto; }
  .chevron { color: var(--gris); font-size: 20px; }
  .encore { font-size: 14px; font-weight: 600; }
  .liste { display: flex; gap: 8px; }
  .liste a { display: flex; align-items: center; justify-content: center; min-width: 34px; min-height: 44px; }
  .volets { display: contents; --c: var(--encre); --c-sur: var(--papier); --c-encre: var(--encre); --c-fond: var(--cadre); }
  .volets h2 { margin: -6px 0 0; font-size: 26px; }
  .hors { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .hors button { display: flex; align-items: center; gap: 8px; min-height: 60px; padding: 8px 12px; text-align: left; border-radius: 16px; border: 1px solid var(--trait); background: var(--papier); color: var(--encre); }
  .hors button.tenu { background: var(--encre); color: var(--papier); }
  .hors .v { font-family: var(--serif); font-size: 21px; min-width: 40px; }
  .hors .code { flex: 1; min-width: 0; font-size: 12px; font-weight: 700; overflow-wrap: anywhere; }
  .ancien { margin: 0; font-size: 14px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
  .puce { flex: none; min-height: 44px; border-radius: 22px; }
</style>
