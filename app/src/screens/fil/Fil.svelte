<script lang="ts">
  import { untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { estArrive } from '@core/minuteur.ts';
  import { ajouterJours, utcVersLocal } from '@core/dates.ts';
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { magasin } from '../../data/magasin.svelte.ts';
  import { blocsDuJour, profil } from '../../data/requetes.ts';
  import { aujourdhui as jourCourant, fuseau, horloge, maintenantLocal } from '../../data/temps.svelte.ts';
  import { ecouleOccurrence, minuteurDe, terminerBloc } from '../../data/actions/blocs.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { couleurRubrique } from '../../ui/couleurs.ts';
  import { styleTeinte } from './teintes.ts';
  import { theme } from '../../ui/theme.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import BarreOnglets from '../../ui/BarreOnglets.svelte';
  import Segment from '../../ui/Segment.svelte';
  import Icone from '../../ui/Icone.svelte';
  import BandeauJours from './BandeauJours.svelte';
  import Journee from './Journee.svelte';
  import Obeissances from './Obeissances.svelte';
  import CarteBas from './CarteBas.svelte';
  import VoletBloc from './VoletBloc.svelte';
  import Reporter from './Reporter.svelte';
  import Confirmer from './Confirmer.svelte';
  import { basculerMinuteur, occurrencesActives, statsJour } from './vue-blocs.ts';
  import { cap, dateLongue, dureeMin } from './format.ts';
  import { jourValide } from './navigation.ts';
  import { documentJournee, exportable, htmlJournee } from './pdf-journee.ts';
  import { chargerImages, genererPdf } from './pdf-journee-fichier.ts';
  import VoletPdf from './VoletPdf.svelte';
  import { imprimer } from '../rapports/pdf.ts';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();

  const aujourdhui = $derived(jourCourant());
  const jour = $derived(jourValide(routeur.params.get('jour')) ?? aujourdhui);
  const estAujourdhui = $derived(jour === aujourdhui);
  const blocs = $derived(blocsDuJour(jour));
  const stats = $derived(statsJour(blocs));
  const actifs = $derived(occurrencesActives());
  const actif = $derived(actifs[0]);
  const prenom = $derived(profil()?.prenom ?? 'Luther');
  const mode = $derived(theme.mode);

  const statLabel = $derived(
    !blocs.length ? 'Aucun bloc prévu' : jour > aujourdhui ? `${blocs.length} bloc${blocs.length > 1 ? 's' : ''} prévu${blocs.length > 1 ? 's' : ''}`
      : `${stats.faits} sur ${stats.total} accomplis · ${stats.servies} ${stats.servies > 1 ? 'thèmes servis' : 'thème servi'}`
  );

  /** Où ouvrir la journée : le bloc en cours, sinon « maintenant » ; un autre jour, son premier bloc. */
  const focusMin = $derived.by(() => {
    if (estAujourdhui) {
      if (actif && actif.jour === jour) return utcVersLocal(Date.parse(actif.debut), fuseau()).minutes;
      return untrack(() => maintenantLocal().minutes);
    }
    // Jour à venir sans bloc : on montre le bloc fantôme de 09:00.
    return blocs[0]?.debutMin ?? (jour > aujourdhui ? 8 * 60 : 6 * 60);
  });

  // Notifications : tant qu'elles ne sont pas autorisées, la cloche mène à l'écran d'autorisation (avec une pastille).
  const notifsOk = typeof Notification !== 'undefined' && Notification.permission === 'granted';

  let selId = $state<string | null>(null);
  let reportId = $state<string | null>(null);
  let confirmId = $state<string | null>(null);
  const refuses = new SvelteSet<string>();

  const blocDe = (id: string | null) => {
    if (!id) return null;
    const o = magasin.trouver('occurrences', id);
    return o ? blocsDuJour(o.jour).find((b) => b.occ.id === id) ?? null : null;
  };
  const selBloc = $derived(reportId || confirmId ? null : blocDe(selId));
  const confBloc = $derived(blocDe(confirmId));

  // Liens profonds : /?bloc=… ouvre le volet, /?reporter=… ouvre le report (depuis Action rapide ou la recherche).
  $effect(() => {
    const p = routeur.params;
    const bloc = p.get('bloc'), rep = p.get('reporter');
    if (!bloc && !rep) return;
    untrack(() => {
      if (bloc) { selId = bloc; routeur.definir('bloc', null); }
      if (rep) { reportId = rep; routeur.definir('reporter', null); }
    });
  });

  // Fin prévue atteinte : « As-tu terminé ? » (aussi à l'ouverture si l'app était fermée).
  // Avec plusieurs minuteurs, on les passe un par un : la question suivante vient quand la précédente est répondue.
  $effect(() => {
    if (confirmId) return;
    const fini = actifs.find((a) => a.etat === 'en_cours' && !refuses.has(a.id) && estArrive(minuteurDe(a), horloge.maintenant, (Date.parse(a.fin) - Date.parse(a.debut)) / 1000));
    if (fini) confirmId = fini.id;
  });

  // Deux présentations de la journée : le calendrier (heures) et le tableau (prêtes, à faire, en cours, terminées).
  // On passe de l'une à l'autre en glissant sur la bande des jours, ou avec les deux boutons ; le choix est gardé sur l'appareil.
  type Vue = 'calendrier' | 'tableau';
  const CLE_VUE = 'luther-life:vue-fil';
  let vue = $state<Vue>((() => { try { return localStorage.getItem(CLE_VUE) === 'tableau' ? 'tableau' : 'calendrier'; } catch { return 'calendrier'; } })());
  function choisirVue(v: Vue) {
    if (v === vue) return;
    vue = v;
    try { localStorage.setItem(CLE_VUE, v); } catch { /* stockage indisponible : le choix ne dure que cette visite */ }
  }
  let departVue: { x: number; y: number; t: number } | null = null;
  const vueDebut = (e: TouchEvent) => { const t = e.touches[0]; departVue = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, t: Date.now() } : null; };
  function vueFin(e: TouchEvent) {
    const d = departVue; departVue = null;
    const t = e.changedTouches[0];
    if (!d || !t) return;
    const dx = t.clientX - d.x, dy = t.clientY - d.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.4 || Date.now() - d.t > 700) return;
    choisirVue(dx < 0 ? 'tableau' : 'calendrier');
  }

  // Sens du dernier changement de jour (1 = vers demain) : la journée entre du côté d'où l'on vient.
  let sens = $state(1);
  function choisirJour(j: string) { sens = j >= jour ? 1 : -1; selId = null; routeur.definir('jour', j === aujourdhui ? null : j); }

  // Glisser la journée vers la gauche (jour suivant) ou vers la droite (jour précédent).
  let depart: { x: number; y: number; t: number } | null = null;
  function toucheDebut(e: TouchEvent) { const t = e.touches[0]; depart = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, t: Date.now() } : null; }
  // Un glissement franchement horizontal ne doit pas déclencher le « retour » du navigateur : on l'annule (écouteur non passif).
  let pan: HTMLDivElement | undefined = $state();
  $effect(() => {
    const el = pan;
    if (!el) return;
    const bloquer = (e: TouchEvent) => {
      const t = e.touches[0];
      if (depart && t && e.cancelable && Math.abs(t.clientX - depart.x) > 12 && Math.abs(t.clientX - depart.x) > Math.abs(t.clientY - depart.y) * 1.6) e.preventDefault();
    };
    el.addEventListener('touchmove', bloquer, { passive: false });
    return () => el.removeEventListener('touchmove', bloquer);
  });
  function toucheFin(e: TouchEvent) {
    const d = depart; depart = null;
    const t = e.changedTouches[0];
    if (!d || !t) return;
    const dx = t.clientX - d.x, dy = t.clientY - d.y;
    // Geste net : assez long, plutôt horizontal, assez vif (sinon c'est un défilement ou une hésitation).
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6 || Date.now() - d.t > 700) return;
    choisirJour(ajouterJours(jour, dx < 0 ? 1 : -1));
  }

  function confirmer(corriger: boolean) {
    const b = confBloc;
    if (!b) { confirmId = null; return; }
    const sec = ecouleOccurrence(b.occ);
    terminerBloc(b.occ.id);
    confirmId = null;
    if (corriger) selId = b.occ.id;
    else dire(`« ${b.titre} » cochée · ${dureeMin(Math.round(sec / 60))}`);
  }
  /** PDF de la journée : un vrai fichier (recap des projets en cours, créneaux effectués vides compris, notes du jour), proposé au partage ou au téléchargement. */
  let pdf = $state<File | null>(null);
  let pdfEnCours = $state(false);
  async function exporterPdf() {
    if (pdfEnCours) return;
    if (!exportable(jour, aujourdhui)) { dire('Rien à exporter pour un jour à venir'); return; }
    pdfEnCours = true;
    const doc = documentJournee(jour, aujourdhui);
    try {
      const blob = await genererPdf(doc, await chargerImages(doc));
      pdf = new File([blob], `Ma-journee-${jour}.pdf`, { type: 'application/pdf' });
    } catch {
      // Secours : la boîte d'impression du navigateur.
      if (!imprimer(htmlJournee(doc))) dire('PDF indisponible sur cet appareil');
    } finally { pdfEnCours = false; }
  }
  function pasEncore() { if (confirmId) refuses.add(confirmId); confirmId = null; }
</script>

<div class="ecran-fil">
  <header class="entete">
    <div class="ligne">
      <span class="titre appli">{prenom} Life</span>
      <div class="actions">
        <a class="rond" href="/apps" aria-label="Mes apps"><Icone nom="apps" taille={19} /></a>
        <a class="rond" href="/carnet" aria-label="Bibliothèque et Carnet"><Icone nom="livre" taille={19} /></a>
        <a class="rond" href="/recherche" aria-label="Rechercher"><Icone nom="recherche" taille={19} /></a>
        <a class="rond cloche" href={notifsOk ? '/reglages' : '/autoriser-notifications'} aria-label="Notifications">
          <Icone nom="cloche" taille={19} />{#if !notifsOk}<span class="pastille"></span>{/if}
        </a>
        <a class="rond plus" href="/tache/nouvelle{estAujourdhui ? '' : `?jour=${jour}`}" aria-label="Ajouter une tâche"><Icone nom="plus" taille={20} trait={2.2} /></a>
      </div>
    </div>
    <div class="ligne bas">
      <div class="col">
        <h1 class="titre">{cap(dateLongue(jour))}</h1>
        <span class="muted stat">{statLabel}</span>
      </div>
      <div class="jour-pct">
        <span class="mono muted">jour {stats.pct} %</span>
        <span class="segments">
          {#each stats.segments as s (s.couleur)}<span style:width="{s.pct}%" style:background={couleurRubrique(s.couleur, mode)}></span>{/each}
        </span>
      </div>
    </div>
  </header>

  <div class="vues">
    <Segment valeur="jour" options={[
      { valeur: 'jour', label: 'Jour' },
      { valeur: 'semaine', label: 'Semaine', href: `/semaine${estAujourdhui ? '' : `?semaine=${jour}`}` },
      { valeur: 'mois', label: 'Mois', href: `/mois${estAujourdhui ? '' : `?mois=${jour.slice(0, 7)}`}` }
    ]} />
  </div>

  <div class="zone-vue" ontouchstart={vueDebut} ontouchend={vueFin} role="presentation">
    <div class="bascule" role="group" aria-label="Présentation de la journée">
      <button type="button" class:actif={vue === 'calendrier'} aria-pressed={vue === 'calendrier'} onclick={() => choisirVue('calendrier')}>Calendrier</button>
      <span class="points" aria-hidden="true"><i class:actif={vue === 'calendrier'}></i><i class:actif={vue === 'tableau'}></i></span>
      <button type="button" class:actif={vue === 'tableau'} aria-pressed={vue === 'tableau'} onclick={() => choisirVue('tableau')}>Tableau</button>
      <button type="button" class="pdf" class:occupe={pdfEnCours} aria-busy={pdfEnCours} aria-label="Exporter la journée en PDF" onclick={exporterPdf}><Icone nom="rapports" taille={18} trait={2} /></button>
    </div>
    <BandeauJours {jour} {aujourdhui} onchoisir={choisirJour} />
  </div>

  <div class="pan" bind:this={pan} ontouchstart={vue === 'calendrier' ? toucheDebut : undefined} ontouchend={vue === 'calendrier' ? toucheFin : undefined} role="presentation">
    {#key jour}
      <div class="page" in:fly={{ x: sens * 36, duration: 230, easing: cubicOut, opacity: 0 }}>
        {#if vue === 'tableau'}
          <Obeissances {jour} />
        {:else}
          <Journee {blocs} {jour} {aujourdhui} {estAujourdhui} {focusMin} onouvrir={(id) => (selId = id)} onjouer={basculerMinuteur} />
        {/if}
      </div>
    {/key}
  </div>

  <CarteBas {blocs} {jour} {aujourdhui} {actifs} onouvrir={(id) => (selId = id)} onjouer={basculerMinuteur} onterminer={(id) => (confirmId = id)} />

  <BarreOnglets filet={false} />
</div>

<VoletPdf fichier={pdf} onfermer={() => (pdf = null)} />

<VoletBloc b={selBloc} {aujourdhui} onfermer={() => (selId = null)} onjouer={basculerMinuteur} onterminer={(id) => (confirmId = id)} onreporter={(id) => (reportId = id)} />

<Reporter occId={reportId} {aujourdhui} onfermer={() => (reportId = null)} onvalide={() => { reportId = null; selId = null; }} />

<div style={confBloc ? styleTeinte(confBloc.couleur, mode) : ''}>
  <Confirmer ouvert={!!confBloc} sur="{dureeMin(Math.round((confBloc ? ecouleOccurrence(confBloc.occ, horloge.maintenant) : 0) / 60))} écoulées" question="As-tu terminé « {confBloc?.titre ?? ''} » ?">
    <button type="button" class="oui" onclick={() => confirmer(false)}>Oui, c’est fait</button>
    <div class="duo">
      <button type="button" class="non" onclick={() => confirmer(true)}>Corriger le temps</button>
      <button type="button" class="non" onclick={pasEncore}>Pas encore</button>
    </div>
  </Confirmer>
</div>

<style>
  .ecran-fil { height: 100dvh; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; background: var(--fond); overflow: hidden; }
  .entete { padding: calc(20px + var(--haut-sûr)) 18px 4px; display: flex; flex-direction: column; gap: 6px; flex: none; }
  .ligne { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .ligne.bas { align-items: flex-end; }
  .appli { font-size: 15px; letter-spacing: 0.01em; }
  .actions { display: flex; gap: 6px; }
  .cloche { position: relative; }
  .pastille { position: absolute; top: 9px; right: 10px; width: 8px; height: 8px; border-radius: 4px; background: var(--maintenant); }
  .plus { background: var(--inverse); color: var(--inverse-texte); border: 0; }
  .col { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  h1 { font-size: 30px; line-height: 1.05; }
  .stat { font-size: 13px; }
  .jour-pct { flex: none; width: 92px; display: flex; flex-direction: column; gap: 5px; align-items: flex-end; }
  .jour-pct .mono { font-size: 12px; }
  .segments { width: 92px; height: 6px; border-radius: 3px; background: var(--surface-2); overflow: hidden; display: flex; }
  .vues { padding: 2px 18px 6px; flex: none; }
  /* Zone de glissement entre le choix Jour/Semaine/Mois et les dates : le doigt change de présentation. */
  .zone-vue { flex: none; touch-action: pan-y; }
  .bascule { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 0 18px; }
  .bascule button { min-height: 36px; padding: 0 10px; border: 0; background: transparent; color: var(--muted); font-size: 12px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
  .bascule button.actif { color: var(--texte); }
  .bascule button.pdf { position: relative; width: 36px; padding: 0; display: flex; align-items: center; justify-content: center; margin-left: 4px; }
  .bascule button.pdf.occupe { opacity: 0.45; }
  .bascule button.pdf::after { content: ''; position: absolute; inset: -4px; }
  .points { display: inline-flex; gap: 5px; }
  .points i { width: 6px; height: 6px; border-radius: 3px; background: var(--surface-2); }
  .points i.actif { background: var(--texte); }
  /* touch-action : le défilement vertical reste au navigateur, le glissement horizontal nous revient. */
  .pan { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; touch-action: pan-y; }
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  /* Sur la maquette du Fil, la barre d'onglets n'a pas de filet (la carte du bas la sépare déjà). */
</style>
