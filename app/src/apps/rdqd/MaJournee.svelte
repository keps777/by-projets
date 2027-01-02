<script lang="ts">
  // La journée d'un coup d'œil : le temps avec Dieu en très grand, ce qui a été médité, l'objectif du jour s'il existe.
  import JourEnGrand from '../commun/accueil/JourEnGrand.svelte';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { butDuJour } from '../priere/mois.ts';
  import { enCours, rencontres } from './etat.svelte.ts';
  import { butsDeTemps, objectifsRdqd, tempsVif } from './accueil.svelte.ts';
  import { secondesDeLaSemaine } from './mois.ts';
  import { titreRefs } from './modele.ts';
  import { dureeLisible } from './vue.ts';

  let { manque }: { /** Rien depuis deux jours. */ manque: boolean } = $props();

  const jour = $derived(aujourdhui());
  const temps = $derived(tempsVif());
  const fait = $derived(temps.get(jour) ?? 0);
  const semaine = $derived(secondesDeLaSemaine(temps, jour));
  const b = $derived(enCours.b?.jour === jour ? enCours.b : null);
  const duJour = $derived(rencontres().filter((r) => r.jour === jour).sort((x, y) => (x.debut ?? 0) - (y.debut ?? 0)));
  const medite = $derived(titreRefs([...duJour.flatMap((r) => r.blocs), ...(b?.blocs ?? [])]));
  const reste = $derived(medite || (b ? 'Rencontre en cours' : duJour.length ? 'Page libre' : fait ? 'Temps noté, rien au cahier' : manque ? 'On reprend' : 'Pas encore de rencontre'));

  const but = $derived(butDuJour(butsDeTemps(objectifsRdqd()), jour));
  const compte = $derived(but?.parJour.get(jour) ?? 0);
  const etatBut = $derived(!but ? 'Pas d’objectif du jour' : compte >= but.cible ? '✓ Objectif atteint' : `Reste ${dureeLisible(Math.ceil((but.cible - compte) / 60) * 60)}`);
  const href = $derived(enCours.b ? '/rdqd/rencontre' : duJour.length ? `/rdqd/page/${duJour[duJour.length - 1].id}` : '/rdqd/cahier');
</script>

<JourEnGrand {href} aria="Ma rencontre : aujourd’hui {dureeLisible(fait)}{but ? ` sur ${dureeLisible(but.cible)}` : ''}, cette semaine {dureeLisible(semaine)}. {reste}. {etatBut}"
  valeur={dureeLisible(fait)} cible={but ? `sur ${dureeLisible(but.cible)}` : ''} pct={but ? (100 * compte) / but.cible : null} {reste} discret={!medite}
  gauche={etatBut} droite="Semaine {dureeLisible(semaine)}" />
