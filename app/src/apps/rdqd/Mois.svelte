<script lang="ts">
  // Le mois : le temps avec Dieu de chaque jour au calendrier, puis la complétude de chaque projet sur ce mois.
  import { moisDe, premierDuMois } from '@core/dates.ts';
  import type { Jour, Mois } from '@core/types.ts';
  import Calendrier from '../commun/accueil/Calendrier.svelte';
  import Completude from '../commun/accueil/Completude.svelte';
  import { dureeCourte, type CaseMois, type LigneMois } from '../commun/accueil/mois.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { butDuJour, completionTemps } from '../priere/mois.ts';
  import { projets, rencontres } from './etat.svelte.ts';
  import { butsDeTemps, objectifsRdqd, tempsVif, type ObjectifRdqd } from './accueil.svelte.ts';
  import { bilanMois, completionProjet, joursAvecDieu, niveauDuJour } from './mois.ts';
  import { jourMois } from './dates.ts';
  import { dureeLisible, suivis } from './vue.ts';

  const auj = $derived(aujourdhui());
  const tout = $derived(rencontres());
  const temps = $derived(tempsVif());
  const faits = $derived(joursAvecDieu(tout, temps));
  const objectifs = $derived(objectifsRdqd());
  const buts = $derived(butsDeTemps(objectifs));
  const bilan = (mois: Mois) => bilanMois(temps, faits, mois, auj);
  /** La page la plus tardive de chaque jour. */
  const pages = $derived(new Map([...tout].sort((x, y) => (x.debut ?? 0) - (y.debut ?? 0)).map((r) => [r.jour, r.id])));
  /** La légende ne se dit que si un jour du mois montré a un objectif. */
  const avecBut = (mois: Mois): boolean => buts.some((o) => !!o.cible && moisDe(o.debut) <= mois && (!o.fin || o.fin >= premierDuMois(mois)));

  function caseDe(j: Jour): CaseMois {
    const s = temps.get(j) ?? 0, faite = faits.has(j), but = butDuJour(buts, j);
    const { niveau, part } = niveauDuJour(s, faite, but ? { cible: but.cible, fait: but.parJour.get(j) ?? 0 } : null);
    const dit = s ? dureeLisible(s) : faite ? 'rencontre sans durée' : 'pas de rencontre';
    return { niveau, part, texte: dureeCourte(s) || (faite ? '✓' : ''), href: pages.has(j) ? `/rdqd/page/${pages.get(j)}` : '/rdqd/cahier',
      aria: `${jourMois(j)} : ${dit}${part === null ? '' : niveau === 'plein' ? ', objectif atteint' : ', objectif pas atteint'}` };
  }

  const pluriel = (n: number, un: string) => `${un}${n > 1 ? 's' : ''}`;
  const quantite = (o: ObjectifRdqd, n: number) => (o.mesure === 'temps' ? dureeLisible(n) : `${n} fois`);

  function lignes(mois: Mois): LigneMois[] {
    const s = suivis(projets(), tout, auj);
    const miens = [...s.enCours, ...s.termines].flatMap(({ p }) => {
      const c = completionProjet(p, tout, mois, auj);
      if (!c) return [];
      const unite = p.genre === 'livre' ? 'chapitre' : 'rencontre';
      const detail = c.cible
        ? `${c.fait} sur ${c.cible} ${pluriel(c.cible, unite)} ${pluriel(c.cible, p.genre === 'livre' ? 'prévu' : 'prévue')}`
        : `${c.fait} ${pluriel(c.fait, unite)} ce mois · ${c.pause ? 'en pause' : 'rien de prévu'}`;
      return [{ id: p.id, href: `/rdqd/projet/${p.id}`, nom: p.nom, pct: c.pct, detail }];
    });
    return [...miens, ...objectifs.flatMap((o) => {
      const c = completionTemps(o, o.parJour, mois);
      if (!c) return [];
      const detail = c.cible ? `${o.mesure === 'temps' ? dureeLisible(c.fait) : c.fait} sur ${quantite(o, c.cible)}` : `${quantite(o, c.fait)} ce mois · pas de cible au mois`;
      return [{ id: o.id, href: `/projets/sous-projet/${o.id}`, nom: o.nom, pct: c.pct, detail }];
    })];
  }
</script>

<Calendrier {auj} total={(m) => dureeLisible(bilan(m).secondes)} detail={(m) => `${bilan(m).jours} ${pluriel(bilan(m).jours, 'jour')} avec Dieu sur ${bilan(m).sur}`} {caseDe}
  legende={(m) => (avecBut(m) ? 'Case pleine : objectif du jour atteint.' : '')}>
  {#snippet children(mois, nom)}<Completude {nom} lignes={lignes(mois)} vide="Aucun projet RDQD en {nom}." />{/snippet}
</Calendrier>
