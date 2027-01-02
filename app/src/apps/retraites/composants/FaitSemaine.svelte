<script lang="ts">
  // « Fait cette semaine » : une ligne par retraite de la semaine (spec §39.9).
  import { lundiDe } from '@core/dates.ts';
  import FaitDuJour from '../../commun/accueil/FaitDuJour.svelte';
  import type { LigneJour } from '../../commun/accueil/mois.ts';
  import { aujourdhui, horloge } from '../../../data/temps.svelte.ts';
  import { retraites } from '../depot.ts';
  import { dureeTexte, etatDe, heureTexte, jourLong, titreDe } from '../logique.ts';
  import { dansLaSemaine, vecues } from '../semaine.ts';

  const jour = $derived(aujourdhui());
  const lignes = $derived<LigneJour[]>(
    retraites().filter((r) => dansLaSemaine(r, lundiDe(jour))).sort((a, b) => a.jour.localeCompare(b.jour) || a.heure - b.heure).map((r) => {
      const etat = etatDe(r), s = vecues(r, horloge.maintenant);
      const sous = `${jourLong(r.jour)} · ${etat === 'close' ? 'faite' : etat === 'cours' ? 'en cours' : r.jour < jour ? 'non commencée' : `à ${heureTexte(r.heure)}`}`;
      const valeur = s ? dureeTexte(s / 60) : '—';
      return { id: r.id, href: `/retraites/fiche/${r.id}`, nom: titreDe(r), sous, valeur, rien: !s, aria: `${titreDe(r)} : ${sous}, ${valeur}` };
    })
  );
</script>

<FaitDuJour titre="Fait cette semaine" {lignes} vide={{ href: '/retraites/preparer', titre: 'Aucune retraite cette semaine', sous: 'Choisir un jour et une durée' }} />
