<script lang="ts">
  // 3. Une personne : ce qui a été fait, où elle en est, le prochain pas.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Orbite from '../dessins/Orbite.svelte';
  import Etapes from '../dessins/Etapes.svelte';
  import Rang from '../composants/Rang.svelte';
  import Vide from '../composants/Vide.svelte';
  import FormProche from '../composants/FormProche.svelte';
  import FormGeste from '../composants/FormGeste.svelte';
  import FormFait from '../composants/FormFait.svelte';
  import FormNote from '../composants/FormNote.svelte';
  import { pasCourant } from '../logique.ts';
  import { quand } from '../formats.ts';
  import { gesteDe, MOTS, type Entree, type Geste } from '../modele.ts';
  import { chemin, ecrireProche, entrees, gestes, ouvrirChemin, proche } from '../magasin.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const p = $derived(proche(id));
  const jour = $derived(aujourdhui());
  const faits = $derived(gestes().filter((g) => g.proche === id).sort((a, b) => b.jour.localeCompare(a.jour)));
  const notes = $derived(entrees().filter((n) => n.proche === id));
  const pas = $derived(pasCourant(chemin(id) ?? undefined));
  let modifier = $state(false), prevoir = $state(false), fait = $state<Geste | null>(null), note = $state<Entree | null>(null);

  function commencerChemin() {
    if (!chemin(id)) ouvrirChemin(id);
    routeur.aller(`/winning-famille/chemin/${id}`);
  }
</script>

<Coque titre={p?.nom ?? 'Introuvable'} surtitre={p?.lien ?? ''} retour="/winning-famille/famille" onglets={onglets('jour')}
  action={p ? { label: `Prier pour ${p.nom}`, onclick: () => routeur.aller(`/winning-famille/prier/${id}`) } : null}
  secondaire={p ? { label: 'Noter', onclick: () => routeur.aller(`/winning-famille/noter/${id}`) } : null}>
  {#if p}
    <Orbite nom={p.nom} gestes={faits} ontouche={(g) => routeur.aller(`/winning-famille/noter/${id}?genre=${g}`)} />
    <Etapes etape={p.etape} onchoisir={(etape) => ecrireProche({ ...p, etape })} />
    <div class="pile">
      {#if p.question}
        <button type="button" class="carte question" onclick={() => (modifier = true)}><span class="rubrique">Sa question</span><span class="q">« {p.question} »</span></button>
      {/if}
      {#if p.prochain}
        <Rang icone={gesteDe(p.prochain.genre).icone} titre={p.prochain.texte || gesteDe(p.prochain.genre).nom} sous="Prochain pas{p.prochain.jour ? ' · ' + quand(p.prochain.jour, jour) : ''}" onclick={() => (prevoir = true)} />
      {:else}
        <Rang icone="plus" titre="Prévoir un geste" sous="Un appel, un repas, un service…" onclick={() => (prevoir = true)} />
      {/if}
      <Rang icone="porte" titre={pas ? pas.titre : chemin(id) ? 'Son chemin est parcouru' : 'Ouvrir un chemin'} sous={pas ? 'Son chemin · pas en cours' : chemin(id) ? 'Voir les pas' : 'Cinq pas proposés, à ta façon'} onclick={commencerChemin} />
    </div>
    {#if notes.length}
      <p class="rubrique titre">Conversations</p>
      <div class="pile">
        {#each notes.slice(0, 5) as n (n.id)}<Rang icone={MOTS.find((m) => m.id === n.mot)?.icone ?? 'crayon'} titre={n.texte} sous={quand(n.jour, jour)} onclick={() => (note = n)} />{/each}
      </div>
    {/if}
    {#if faits.length}
      <p class="rubrique titre">Gestes</p>
      <div class="pile">
        {#each faits.slice(0, 5) as g (g.id)}<Rang icone={gesteDe(g.genre).icone} titre={gesteDe(g.genre).nom} sous={quand(g.jour, jour)} onclick={() => (fait = g)} />{/each}
      </div>
    {/if}
    <p class="centre"><button type="button" class="lien" onclick={() => (modifier = true)}>Modifier</button></p>
    <FormProche ouvert={modifier} {id} onfermer={() => (modifier = false)} onretire={() => routeur.aller('/winning-famille/famille', true)} />
    <FormGeste ouvert={prevoir} {id} onfermer={() => (prevoir = false)} />
    <FormFait geste={fait} onfermer={() => (fait = null)} />
    <FormNote entree={note} onfermer={() => (note = null)} />
  {:else}
    <Vide titre="Ce proche n’est plus là" texte="Retourne à ta famille." />
  {/if}
</Coque>

<style>
  .question { display: flex; flex-direction: column; gap: 8px; padding: 14px 18px; text-align: left; }
  .q { font-family: var(--serif); font-size: 19px; line-height: 1.4; }
  .titre { margin: 20px 0 0; }
  .centre { text-align: center; }
</style>
