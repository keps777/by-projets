<script lang="ts">
  // Le mois : les jours de retraite au calendrier, puis l'objectif de la semaine sur ce mois (spec §39.9).
  import type { Jour, Mois } from '@core/types.ts';
  import Calendrier from '../../commun/accueil/Calendrier.svelte';
  import Completude from '../../commun/accueil/Completude.svelte';
  import { dureeCourte, type LigneMois } from '../../commun/accueil/mois.ts';
  import { aujourdhui, horloge } from '../../../data/temps.svelte.ts';
  import { objectif, retraites } from '../depot.ts';
  import { dureeTexte, jourLong } from '../logique.ts';
  import { completion, parJour } from '../semaine.ts';

  const jour = $derived(aujourdhui());
  const liste = $derived(retraites());
  const temps = $derived(parJour(liste, horloge.maintenant));
  const duMois = (m: Mois) => [...temps].filter(([j]) => j.startsWith(m));
  const total = (m: Mois) => dureeTexte(duMois(m).reduce((t, [, s]) => t + s, 0) / 60);
  function detail(m: Mois) {
    const n = duMois(m).length;
    return `${n} jour${n > 1 ? 's' : ''} de retraite`;
  }
  function caseDe(j: Jour) {
    const s = temps.get(j) ?? 0, r = liste.find((x) => x.jour === j);
    return { niveau: s ? ('plein' as const) : ('vide' as const), texte: dureeCourte(s), href: r ? `/retraites/fiche/${r.id}` : '/retraites/passees',
      aria: `${jourLong(j)} : ${s ? `${dureeTexte(s / 60)} en retraite` : 'pas de retraite'}` };
  }
  function lignes(m: Mois): LigneMois[] {
    const o = objectif();
    const c = o && completion(liste, o, m, horloge.maintenant);
    if (!o || !c) return [];
    return [{ id: 'objectif', href: '/retraites', nom: `${dureeTexte(o.minutes)} par semaine`, pct: c.pct,
      detail: `${dureeTexte(c.fait / 60)} sur ${dureeTexte(c.cible / 60)} · ${c.atteintes} semaine${c.atteintes > 1 ? 's' : ''} sur ${c.semaines}` }];
  }
</script>

<Calendrier auj={jour} {total} {detail} {caseDe}>
  {#snippet children(mois, nom)}<Completude {nom} lignes={lignes(mois)} vide="Aucun objectif par semaine." />{/snippet}
</Calendrier>
