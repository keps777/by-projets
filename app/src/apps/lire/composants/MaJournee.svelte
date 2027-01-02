<script lang="ts">
  // La journée d'un coup d'œil : ce qui est lu aujourd'hui en très grand, l'objectif du jour s'il existe, la semaine.
  import type { Jour } from '@core/types.ts';
  import JourEnGrand from '../../commun/accueil/JourEnGrand.svelte';
  import { mesureDite, mesurePrincipale, RIEN, semaine, tempsDit, type But, type Lu } from '../mois.ts';
  import { duree } from '../logique.ts';

  let { auj, parJour, but }: { auj: Jour; parJour: Map<Jour, Lu>; but: But | null } = $props();

  const lu = $derived(parJour.get(auj) ?? RIEN);
  const mesure = $derived(mesurePrincipale(but, lu));
  const autre = $derived(mesure === 'temps' ? 'pages' : 'temps');
  const sem = $derived(semaine(parJour, auj));
  const semDite = $derived([sem.temps ? duree(sem.temps) : '', sem.pages ? `${sem.pages} p` : ''].filter(Boolean).join(' · ') || '0 min');
  const valeur = $derived(mesureDite(lu[mesure], mesure));
  const cible = $derived(!but ? '' : but.mesure === 'temps' ? `sur ${tempsDit(but.cible)}` : `sur ${but.cible}`);
  const reste = $derived(!but ? 'Pas d’objectif du jour' : lu[but.mesure] >= but.cible ? '✓ Objectif atteint' : `Reste ${mesureDite(but.cible - lu[but.mesure], but.mesure)}`);
  const gauche = $derived(!lu.temps && !lu.pages ? 'Rien lu aujourd’hui' : lu[autre] ? mesureDite(lu[autre], autre) : '');
</script>

<JourEnGrand href={but?.href ?? '/lire/regle'} {valeur} {cible} pct={but ? (100 * lu[but.mesure]) / but.cible : null} {reste} discret={!but} {gauche} droite="Semaine {semDite}"
  aria="Ma lecture : aujourd’hui {valeur}{but ? ` sur ${mesureDite(but.cible, but.mesure)}` : ''}{gauche ? `, ${gauche}` : ''}, cette semaine {semDite}. {reste}" />
