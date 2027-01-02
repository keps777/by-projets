<script lang="ts">
  // « Fait aujourd'hui » (spec §38) : une ligne par projet de lecture et par mesure à objectif.
  import FaitDuJour from '../../commun/accueil/FaitDuJour.svelte';
  import type { LigneJour } from '../../commun/accueil/mois.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { actif, montrees, periodeDe, quantite } from '../noyau/accueil.ts';
  import { projetRelie, projetsLecture } from '../objectifs-ll.ts';
  import { surveiller } from '../surlignages.ts';

  const jour = $derived(aujourdhui());
  const lignes = $derived<LigneJour[]>((surveiller(), projetsLecture()).filter((p) => actif(p, jour)).flatMap((p) => montrees(p).map((m) => {
    const fait = m.parJour.get(jour) ?? 0, sous = periodeDe(p, m, jour), valeur = quantite(m, fait);
    return { id: `${p.id}:${m.cle}`, href: `/projets/sous-projet/${p.id}`, nom: p.nom, sous, valeur, rien: !fait, aria: `${p.nom} : ${valeur} aujourd’hui. ${sous}` };
  })));
  const relie = $derived(projetRelie());
</script>

<FaitDuJour {lignes} vide={{ href: relie ? `/projets/nouveau-sous-projet?projet=${relie.id}` : '/projets', titre: 'Aucun projet de lecture', sous: 'Fixer un objectif dans Luther Life' }} />
