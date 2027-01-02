<script lang="ts">
  // La complétude de chaque projet sur un mois : la règle, les projets de lecture, les sous-projets Luther Life.
  import { dernierDuMois, joursDuMois, moisDe, premierDuMois } from '@core/dates.ts';
  import { fenetreDuMois } from '@core/progression.ts';
  import type { Jour, Mois } from '@core/types.ts';
  import Completude from '../../commun/accueil/Completude.svelte';
  import { pourcent, type LigneMois } from '../../commun/accueil/mois.ts';
  import type { Lecture } from '../depot.ts';
  import { nomUnite } from '../memoire.ts';
  import { jourCourt } from '../logique.ts';
  import { quantite, tempsDit, totalLu, type Lu } from '../mois.ts';
  import { completionProjet, type CompletionProjet, type LivreAuMois } from '../mois-projets.ts';
  import type { ObjectifLecture } from '../objectifs-ll.ts';

  let { auj, mois, nom, l, parJour, objectifs }: { auj: Jour; mois: Mois; /** « janvier » */ nom: string; l: Lecture; parJour: Map<Jour, Lu>; objectifs: ObjectifLecture[] } = $props();

  const livreDe = (ref: string): LivreAuMois | undefined => {
    const b = l.livres.find((x) => x.id === ref);
    return b && { id: b.id, depart: b.depart, total: b.total, fini: b.statut === 'fini', finiLe: b.finiLe };
  };
  function detailSerie(c: CompletionProjet): string {
    if (c.quantite) return `${c.quantite.fait} sur ${c.quantite.cible} ${nomUnite(c.quantite.unite, c.quantite.cible)}`;
    if (!c.sur) return `Rien d’attendu ce mois · prochain livre le ${jourCourt(c.prochain!)}`;
    return `${c.finis} sur ${c.sur} ${c.sur > 1 ? 'livres finis' : 'livre fini'}${c.page ? ` · p. ${c.page.page} / ${c.page.total}` : ''}`;
  }

  const regle = $derived.by((): LigneMois[] => {
    const fait = totalLu(parJour, premierDuMois(mois), dernierDuMois(mois)).temps;
    // La règle n'a pas de date de début : un mois passé sans aucune lecture ne la montre pas.
    if (!l.regle.minutes || (!fait && mois !== moisDe(auj))) return [];
    const cible = l.regle.minutes * 60 * joursDuMois(mois);
    return [{ id: 'regle', href: '/lire/regle', nom: `${l.regle.minutes} minutes par jour`, pct: pourcent(fait, cible), detail: `${tempsDit(fait)} sur ${tempsDit(cible)}` }];
  });
  const series = $derived(l.projets.flatMap((p): LigneMois[] => {
    const c = completionProjet(p, livreDe, l.seances, mois, auj);
    return c ? [{ id: p.id, href: `/lire/projet/${p.id}`, nom: p.titre, pct: c.pct, detail: detailSerie(c) }] : [];
  }));
  const suivis = $derived(objectifs.flatMap((o): LigneMois[] => {
    const f = fenetreDuMois(o, mois);
    if (!f) return [];
    const fait = [...o.parJour].reduce((t, [j, v]) => (j >= f.debut && j <= f.fin ? t + v : t), 0);
    const c = o.auMois(mois, auj);
    const detail = !o.type ? 'Suivi dans Luther Life' : c.cible ? `${quantite(fait, o)} sur ${quantite(c.cible, o)}` : `${quantite(fait, o)} ce mois · pas de cible au mois`;
    return [{ id: o.id, href: o.href, nom: o.nom, pct: c.pct, detail }];
  }));
</script>

<Completude {nom} lignes={[...regle, ...series, ...suivis]} vide="Aucun projet de lecture en {nom}." />
