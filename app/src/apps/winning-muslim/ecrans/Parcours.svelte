<script lang="ts">
  // Mon parcours : les réponses prêtes et l'année, semaine par semaine.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Anneau from '../composants/Anneau.svelte';
  import { onglets } from '../onglets.ts';
  import { BASE } from '../etat.svelte.ts';
  import { amis, appris, notes } from '../depot.ts';
  import { aMaitriser, annee, debutSemaine, jourCourt, rangSemaine } from '../logique.ts';
  import { QUESTIONS } from '../contenu/questions.ts';
  import { VERSETS } from '../contenu/versets.ts';

  const jour = $derived(aujourdhui());
  const an = $derived(jour.slice(0, 4));
  const bilan = $derived(annee(an, notes(), amis()));
  const courante = $derived(rangSemaine(jour));
  const ici = $derived(aMaitriser(QUESTIONS.map((q) => q.id), appris(), notes()));
  const chiffres = $derived([
    [bilan.conversations, bilan.conversations > 1 ? 'conversations' : 'conversation'],
    [bilan.amis, bilan.amis > 1 ? 'amis suivis' : 'ami suivi'],
    [bilan.joursDePriere, bilan.joursDePriere > 1 ? 'jours de prière' : 'jour de prière']
  ] as const);
  const MOTS = { rencontre: 'conversation', priere: 'prière', vide: 'rien de noté' };
</script>

<Coque titre="Prêt à répondre" surtitre={an} onglets={onglets('parcours')}
  action={{ label: 'M’entraîner 3 minutes', onclick: () => routeur.aller(`${BASE}/exercice`) }}>
  <Anneau appris={appris()} {ici} />

  <div class="duo">
    {#each chiffres as [n, mot] (mot)}
      <div class="carte centre chiffre"><span>{n}</span><small>{mot}</small></div>
    {/each}
  </div>

  <p class="rubrique">Mon année, semaine par semaine</p>
  <div class="grille" role="list">
    {#each bilan.semaines as s, i (i)}
      <span role="listitem" class={s} class:courante={i === courante} aria-label={`Semaine du ${jourCourt(debutSemaine(an, i))} : ${MOTS[s]}`}></span>
    {/each}
  </div>
  <p class="petit legende"><i class="rencontre"></i> conversation <i class="priere"></i> prière <i class="ici"></i> cette semaine</p>

  <p class="citation">« {VERSETS.croitre.texte} »</p>
  <p class="centre petit">{VERSETS.croitre.ref}</p>
</Coque>

<style>
  .chiffre { padding: 12px 6px; }
  .chiffre span { display: block; font-family: var(--serif); font-size: 38px; line-height: 1.1; }
  .chiffre small { font-size: 12px; color: var(--gris); }
  .rubrique { margin: 18px 0 10px; }
  .grille { display: grid; grid-template-columns: repeat(13, 1fr); gap: 5px; }
  .grille span { aspect-ratio: 1; border-radius: 5px; background: var(--carte-papier); border: 1px solid var(--trait); }
  .grille span.priere, .legende .priere { background: var(--gris); border-color: var(--gris); }
  .grille span.rencontre, .legende .rencontre { background: var(--encre); border-color: var(--encre); }
  .grille span.courante { background: var(--rouge); border-color: var(--rouge); }
  .legende { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 10px 0 0; }
  .legende i { width: 10px; height: 10px; border-radius: 3px; margin-left: 8px; border: 1px solid; }
  .legende .ici { background: var(--rouge); border-color: var(--rouge); }
  .citation { margin-top: 18px; }
</style>
