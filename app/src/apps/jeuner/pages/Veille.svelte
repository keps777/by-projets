<script lang="ts">
  // La veille : trois choses simples à préparer.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { jourLong } from '../dates.ts';
  import { preparer, projets } from '../depot.ts';
  import { toutesDates } from '../logique.ts';
  import { estNourriture, formeDe } from '../modele.ts';

  let { id }: { id: string } = $props();

  const d = $derived(toutesDates(projets()).find((x) => x.jeune.id === id));
  const repas = $derived(!d || estNourriture(formeDe(d.projet, d.jeune)));
  const choses = $derived(repas
    ? [['Mange normalement ce soir', 'sans te remplir ni te priver'], ['Garde de l’eau à portée de main', 'tu peux boire toute la journée'], ['Choisis un lieu pour prier', 'même cinq minutes au calme']]
    : [['Préviens ceux qui comptent sur toi', 'ils sauront où te trouver'], ['Range ce dont tu te prives', 'hors de vue avant de dormir'], ['Choisis un lieu pour prier', 'même cinq minutes au calme']]);
  const ouvertes = $derived((d?.projet.demandes ?? []).filter((x) => !x.reponse));

  function pret() {
    if (d) preparer(d.projet.id, id);
    routeur.aller('/jeuner', true);
  }
</script>

<Coque titre={d ? 'Prépare ton jeûne' : 'Jeûne introuvable'} surtitre={d ? jourLong(d.jeune.jour) : ''} retour="/jeuner"
  action={d ? { label: 'C’est prêt', onclick: pret } : null}>
  {#if d}
    <ol class="pile">
      {#each choses as [quoi, comment], i (quoi)}
        <li class="carte ligne"><span class="num" aria-hidden="true">{i + 1}</span><span class="corps"><span class="titre-carte">{quoi}</span><span class="sous">{comment}</span></span></li>
      {/each}
    </ol>
    <p class="rubrique etiq">Ton intention</p>
    <p class="intention">{d.projet.intention}</p>
    {#if ouvertes.length}<ul>{#each ouvertes as x (x.id)}<li>{x.texte}</li>{/each}</ul>{/if}
    <p class="liens">
      <a class="lien bas" href="/jeuner/projet/{d.projet.id}">Voir ce jeûne</a>
      <a class="lien bas" href="/jeuner/lire">Lire un passage</a>
    </p>
  {/if}
</Coque>

<style>
  ol { list-style: none; margin: 0; padding: 0; }
  ul { margin: 8px 0 0; padding-left: 20px; line-height: 1.6; }
  .num { width: 34px; height: 34px; flex: none; border-radius: 50%; border: 1px solid var(--gris); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 17px; }
  .intention { margin: 0; font-family: var(--serif); font-size: 24px; line-height: 1.3; overflow-wrap: anywhere; }
  .liens { display: flex; gap: 22px; }
</style>
