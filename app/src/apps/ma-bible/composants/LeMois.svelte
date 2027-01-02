<script lang="ts">
  // Le mois (spec §38) : les chapitres (sinon le temps) de chaque jour au calendrier, puis la complétude de chaque projet.
  import type { Jour, Mois } from '@core/types.ts';
  import Calendrier from '../../commun/accueil/Calendrier.svelte';
  import Completude from '../../commun/accueil/Completude.svelte';
  import type { LigneMois } from '../../commun/accueil/mois.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { duree } from '../../priere/logique.ts';
  import { bilanMoisBible, butsDuJour, caseBible, completion, detailMois } from '../noyau/accueil.ts';
  import { lectureParJour, projetsLecture } from '../objectifs-ll.ts';
  import { surveiller } from '../surlignages.ts';

  const jour = $derived(aujourdhui());
  const lu = $derived((surveiller(), lectureParJour()));
  const projets = $derived((surveiller(), projetsLecture()));
  const bilan = (mois: Mois) => bilanMoisBible(lu.chapitres, lu.temps, mois, jour);
  const court = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const ch = (n: number) => `${n.toLocaleString('fr-CA')} chapitre${n > 1 ? 's' : ''}`;

  /** La légende ne parle d'objectif que si un jour du mois montré en a un. */
  const avecBut = (mois: Mois) => projets.some((p) => p.mesures.some((m) => m.periode === 'jour' && !!m.cible && (m.cle === 'temps' || m.cle.startsWith('temps:') || m.cle === 'nombre:chapitres')) && completion(p, mois) !== null);

  function caseDe(j: Jour) {
    const c = caseBible(lu.chapitres, lu.temps, butsDuJour(projets, j), j);
    const dit = [c.chapitres ? ch(c.chapitres) : '', c.secondes >= 30 ? duree(c.secondes) : ''].filter(Boolean).join(', ') || 'rien';
    return { niveau: c.niveau, part: c.part, texte: c.texte, href: `/ma-bible/cahier?vue=historique&j=${j}`,
      aria: `${court.format(new Date(`${j}T12:00:00Z`))} : ${dit}${c.part === null ? '' : c.niveau === 'plein' ? ', objectif atteint' : ', objectif pas atteint'}` };
  }

  function lignes(mois: Mois): LigneMois[] {
    return projets.flatMap((p) => {
      const c = completion(p, mois);
      return c ? [{ id: p.id, href: `/projets/sous-projet/${p.id}?mois=${mois}`, nom: p.nom, pct: c.pct, detail: detailMois(c.parts) }] : [];
    });
  }
</script>

<Calendrier auj={jour} total={(m) => `${bilan(m).chapitres.toLocaleString('fr-CA')} ch.`}
  detail={(m) => { const b = bilan(m); return `${duree(b.secondes)} · ${b.jours} jour${b.jours > 1 ? 's' : ''} sur ${b.sur}`; }} {caseDe}
  legende={(m) => (avecBut(m) ? 'Case pleine : objectif du jour atteint.' : '')}>
  {#snippet children(mois, nom)}<Completude {nom} lignes={lignes(mois)} vide="Aucun projet de lecture en {nom}." />{/snippet}
</Calendrier>
