<script lang="ts">
  // « Fait aujourd'hui » : une ligne par projet de prière en cours, objectifs de temps puis défis en jours.
  import FaitDuJour from '../../commun/accueil/FaitDuJour.svelte';
  import type { LigneJour } from '../../commun/accueil/mois.ts';
  import { retraitesDu } from '../retraites-ll.svelte.ts';
  import { diteRetraites } from '../retraites.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { projets } from '../magasin.svelte.ts';
  import { objectifs, type ObjectifSuivi } from '../objectifs-ll.svelte.ts';
  import { avancement } from '../objectifs.ts';
  import { actifLe, defiDuJour, etatDefi } from '../mois.ts';
  import { duree } from '../logique.ts';

  const jour = $derived(aujourdhui());
  const temps = $derived(objectifs().filter((o) => actifLe(o, jour)));
  const defis = $derived(projets().filter((p) => defiDuJour(p, jour)));
  const PERIODES = { semaine: 'Semaine', mois: 'Mois', total: 'Au total' };

  /** Sous le nom : où en est la période de l'objectif. */
  function periode(o: ObjectifSuivi): string {
    const fait = avancement(o, o.parJour, jour).fait;
    if (o.periode === 'jour') {
      if (!o.cible) return 'Chaque jour, sans cible';
      return fait >= o.cible ? `✓ ${duree(o.cible)} atteint` : `Reste ${duree(o.cible - fait)} sur ${duree(o.cible)}`;
    }
    const total = o.cible ? `${duree(fait)} / ${duree(o.cible)}` : duree(fait);
    return `${PERIODES[o.periode]} : ${total}${o.cible && fait >= o.cible ? ' ✓' : ''}`;
  }

  const retraites = $derived(retraitesDu(jour));
  const lignes = $derived<LigneJour[]>([
    ...temps.map((o) => {
      const auj = o.parJour.get(jour) ?? 0;
      const r = retraites?.id === o.id ? retraites : null;
      const suite = r ? `${diteRetraites(r.parJour.get(jour) ?? 0, r.nombre)} · ${periode(o)}` : periode(o);
      return { id: o.id, href: '/priere/projets', nom: o.nom, sous: suite, valeur: duree(auj), rien: !auj, aria: `${o.nom} : ${duree(auj)} aujourd’hui. ${suite}` };
    }),
    ...defis.map((p) => {
      const d = etatDefi(p, jour);
      return { id: p.id, href: `/priere/projet/${p.id}`, nom: p.nom, sous: `Jour ${d.n} sur ${p.jours} · ${d.prie ? 'prié' : 'pas encore'}`, valeur: d.prie ? '✓' : '—', rien: !d.prie,
        aria: `${p.nom} : jour ${d.n} sur ${p.jours}, ${d.prie ? 'prié aujourd’hui' : 'pas encore prié aujourd’hui'}` };
    })
  ]);
</script>

<FaitDuJour {lignes} vide={{ href: '/priere/projets', titre: 'Aucun projet de prière en cours', sous: 'Fixer un objectif de temps ou un défi' }} />
