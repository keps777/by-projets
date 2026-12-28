<script lang="ts">
  // Ce que chaque personne garde quel que soit le lien : le pont, les dates, les questions, les promesses,
  // les moments, et son icône sur l'écran d'accueil.
  import { moisDe } from '@core/dates.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { pierresDuMois, pluriel } from '../logique.ts';
  import { base, pierres, prenom } from '../magasin.ts';
  import FormPrenom from './FormPrenom.svelte';
  import SurAccueil from './SurAccueil.svelte';

  const n = $derived(pierresDuMois(pierres(), moisDe(aujourdhui())).length);
  let nommer = $state(false);
  let epingler = $state(new URLSearchParams(location.search).has('accueil'));
</script>

<nav class="bt-aussi" aria-label="Aussi entre nous">
  <a class="epaisse ligne-carte" href={`${base()}/pont`}><span class="corps"><strong>Notre pont et nos dates</strong><small>{pluriel(n, 'pierre')} ce mois</small></span><span class="droite">→</span></a>
  <div class="clavier" style="--col: 3">
    <a class="touche" href={`${base()}/connaitre`}>Connaître</a>
    <a class="touche" href={`${base()}/promesses`}>Promesses</a>
    <a class="touche" href={`${base()}/moments`}>Moments</a>
  </div>
</nav>
<div class="liens">
  <button type="button" class="lien gris" onclick={() => (nommer = true)}>Modifier son prénom ou le lien</button>
  <button type="button" class="lien" onclick={() => (epingler = true)}>Mettre « {prenom() || 'X'} et Moi » sur l’écran d’accueil</button>
</div>

<SurAccueil ouvert={epingler} onfermer={() => (epingler = false)} />
<FormPrenom ouvert={nommer} onfermer={() => (nommer = false)} />

<style>
  .bt-aussi { margin-top: 26px; }
  .bt-aussi .touche { min-height: 58px; }
</style>
