<script lang="ts">
  // « Fait aujourd'hui » : les livres et thèmes en cours, puis les objectifs Luther Life du projet DDEWG.
  import FaitDuJour from '../commun/accueil/FaitDuJour.svelte';
  import type { LigneJour } from '../commun/accueil/mois.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { avancement } from '../priere/objectifs.ts';
  import { actifLe } from '../priere/mois.ts';
  import { enCours, projets, rencontres } from './etat.svelte.ts';
  import { objectifsRdqd, type ObjectifRdqd } from './accueil.svelte.ts';
  import { projetDuJour } from './mois.ts';
  import { dureeLisible, suivis } from './vue.ts';

  const jour = $derived(aujourdhui());
  const PERIODES = { jour: '', semaine: 'Semaine', mois: 'Mois', total: 'Au total' };
  const quantite = (o: ObjectifRdqd, n: number) => (o.mesure === 'temps' ? dureeLisible(n) : `${n} fois`);
  /** « 12 min sur 30 min », « 2 sur 3 fois » : l’unité ne se dit qu’une fois. */
  const sur = (o: ObjectifRdqd, n: number, cible: number, entre: string) => `${o.mesure === 'temps' ? dureeLisible(n) : n}${entre}${quantite(o, cible)}`;

  /** Sous le nom : où en est la période de l'objectif. */
  function periode(o: ObjectifRdqd): string {
    const fait = avancement(o, o.parJour, jour).fait;
    if (o.periode === 'jour') {
      if (!o.cible) return 'Chaque jour, sans cible';
      return fait >= o.cible ? `✓ ${quantite(o, o.cible)} atteint` : `Reste ${sur(o, o.cible - fait, o.cible, ' sur ')}`;
    }
    const total = o.cible ? sur(o, fait, o.cible, ' / ') : quantite(o, fait);
    return `${PERIODES[o.periode]} : ${total}${o.cible && fait >= o.cible ? ' ✓' : ''}`;
  }

  const miens = $derived.by((): LigneJour[] => {
    const tout = rencontres(), s = suivis(projets(), tout, jour), b = enCours.b;
    return [...s.enCours, ...s.termines].flatMap(({ p }) => {
      const d = projetDuJour(p, tout, jour);
      if (!d) return [];
      const ouverte = !!b && b.jour === jour && (b.projet === p.id || (p.genre === 'livre' && b.blocs.some((x) => x.l === p.livre)));
      const avance = `${d.faits} sur ${d.total} ${p.genre === 'livre' ? 'chapitre' : 'rencontre'}${d.total > 1 ? 's' : ''}`;
      const sous = ouverte ? `En cours · ${avance}` : d.fait ? `${d.refs || 'Page libre'} · ${avance}` : `${avance} · pas encore`;
      return [{ id: p.id, href: `/rdqd/projet/${p.id}`, nom: p.nom, sous, valeur: d.fait ? '✓' : '—', rien: !d.fait,
        aria: `${p.nom} : ${d.fait ? 'médité aujourd’hui' : 'pas encore aujourd’hui'}. ${sous}` }];
    });
  });

  const objectifs = $derived(objectifsRdqd().filter((o) => actifLe(o, jour)).map((o): LigneJour => {
    const auj = o.parJour.get(jour) ?? 0, suite = periode(o);
    const valeur = o.mesure === 'temps' ? dureeLisible(auj) : String(auj);
    return { id: o.id, href: `/projets/sous-projet/${o.id}`, nom: o.nom, sous: suite, valeur, rien: !auj, aria: `${o.nom} : ${quantite(o, auj)} aujourd’hui. ${suite}` };
  }));
</script>

<FaitDuJour lignes={[...miens, ...objectifs]} vide={{ href: '/rdqd/projets', titre: 'Aucun projet RDQD en cours', sous: 'Un livre ou un thème, à ton rythme' }} />
