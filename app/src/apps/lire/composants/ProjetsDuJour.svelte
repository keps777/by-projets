<script lang="ts">
  // « Fait aujourd'hui » : la règle, chaque projet de lecture, chaque sous-projet Luther Life, puis les livres hors projet.
  import type { Jour } from '@core/types.ts';
  import FaitDuJour from '../../commun/accueil/FaitDuJour.svelte';
  import type { LigneJour } from '../../commun/accueil/mois.ts';
  import { actifLe } from '../../priere/mois.ts';
  import { avancement } from '../../priere/objectifs.ts';
  import { avancementObjectif, periodeDite, quantiteLue } from '../avancement.ts';
  import { titreDe, type Lecture } from '../depot.ts';
  import { nomUnite, objectifDe } from '../memoire.ts';
  import { creneauActuel, creneaux, joursLus, serie } from '../logique.ts';
  import { pagesDites, quantite, RIEN, tempsDit, type Lu } from '../mois.ts';
  import type { ObjectifLecture } from '../objectifs-ll.ts';

  let { auj, l, parJour, objectifs }: { auj: Jour; l: Lecture; parJour: Map<Jour, Lu>; objectifs: ObjectifLecture[] } = $props();
  const PERIODES = { semaine: 'Semaine', mois: 'Mois', total: 'Au total' };

  const pages = $derived.by(() => {
    const par = new Map<string, number>();
    for (const s of l.seances) if (s.jour === auj) for (const [id, n] of Object.entries(s.livres)) par.set(id, (par.get(id) ?? 0) + n);
    return par;
  });
  const finis = $derived(new Set(l.livres.filter((b) => b.statut === 'fini').map((b) => b.id)));

  function ligne(id: string, href: string, nom: string, sous: string, valeur: string, rien: boolean, dit = valeur): LigneJour {
    return { id, href, nom, sous, valeur: rien ? '—' : valeur, rien, aria: `${nom} : ${rien ? 'rien' : dit} aujourd’hui. ${sous}` };
  }
  function ou(ref: string): string {
    const b = l.livres.find((x) => x.id === ref);
    return `${titreDe(l, ref)}${b?.page ? ` · p.\u00a0${b.page}${b.total ? `/${b.total}` : ''}` : ''}`;
  }
  /** Sous un sous-projet : où en est la période de son objectif. */
  function periode(o: ObjectifLecture): string {
    const fait = avancement(o, o.parJour, auj).fait;
    if (o.periode === 'jour') return !o.cible ? 'Chaque jour, sans cible' : fait >= o.cible ? `✓ ${quantite(o.cible, o)} atteint` : `Reste ${quantite(o.cible - fait, o)} sur ${quantite(o.cible, o)}`;
    const total = o.cible ? `${quantite(fait, o)} / ${quantite(o.cible, o)}` : quantite(fait, o);
    return `${PERIODES[o.periode]} : ${total}${o.cible && fait >= o.cible ? ' ✓' : ''}`;
  }

  const regle = $derived.by((): LigneJour[] => {
    if (!l.regle.minutes) return [];
    const temps = (parJour.get(auj) ?? RIEN).temps;
    const suite = serie(joursLus(l.seances), auj);
    const sous = `Ma règle${temps >= l.regle.minutes * 60 ? ' · ✓ atteinte' : suite ? ` · série de ${suite} j` : ''}`;
    return [ligne('regle', '/lire/regle', `${l.regle.minutes} minutes par jour`, sous, tempsDit(temps), !temps)];
  });

  const series = $derived(l.projets.flatMap((p): LigneJour[] => {
    const liste = creneaux(p, (r) => finis.has(r), auj);
    const lu = p.livres.reduce((t, ref) => t + (ref ? (pages.get(ref) ?? 0) : 0), 0);
    const actuel = creneauActuel(liste);
    const periode = avancementObjectif(p, l.seances, auj);
    const livre = !actuel ? 'Projet accompli' : actuel.ref ? ou(actuel.ref) : `Livre ${actuel.i + 1} à choisir`;
    if (periode) {
      const { unite } = objectifDe(p);
      const secondes = unite === 'minutes' ? (parJour.get(auj) ?? RIEN).temps : 0;
      const duJour = unite === 'minutes' ? secondes : quantiteLue(p, l.seances, auj, auj);
      if (p.debut > auj || (!duJour && !actuel)) return [];
      const sous = `${livre} · ${periode.fait} / ${periode.cible} ${nomUnite(unite, periode.cible)} ${periodeDite(p)}${periode.fait >= periode.cible ? ' ✓' : ''}`;
      return [ligne(p.id, `/lire/projet/${p.id}`, p.titre, sous, unite === 'minutes' ? tempsDit(duJour) : `${duJour} p`, !duJour, unite === 'minutes' ? tempsDit(duJour) : pagesDites(duJour))];
    }
    if (!lu && (p.debut > auj || !actuel)) return [];
    const sous = `${livre}${liste.some((c) => c.etat === 'retard') ? ' · en retard' : ''}`;
    return [ligne(p.id, `/lire/projet/${p.id}`, p.titre, sous, `${lu} p`, !lu, pagesDites(lu))];
  }));

  const suivis = $derived(objectifs.filter((o) => actifLe(o, auj)).map((o) => {
    const v = o.parJour.get(auj) ?? 0;
    const valeur = o.type === 'oui_non' ? '✓' : o.mesure === 'pages' ? `${v} p` : quantite(v, o);
    return ligne(o.id, o.href, o.nom, o.type ? periode(o) : 'Suivi dans Luther Life', valeur, !v, o.type === 'oui_non' ? 'fait' : quantite(v, o));
  }));

  const hors = $derived([...pages].filter(([id, n]) => n > 0 && !l.projets.some((p) => p.livres.includes(id))).map(([id, n]) => {
    const b = l.livres.find((x) => x.id === id);
    const sous = `Hors projet${b?.page ? ` · page ${b.page}${b.total ? ` sur ${b.total}` : ''}` : ''}`;
    return ligne(id, `/lire/livre/${id}`, titreDe(l, id), sous, `${n} p`, false, pagesDites(n));
  }));

  const lignes = $derived([...regle, ...series, ...suivis, ...hors]);
</script>

<FaitDuJour {lignes} vide={{ href: '/lire/projet/nouveau', titre: 'Aucun projet de lecture en cours', sous: 'Prévoir une série de livres' }} />
