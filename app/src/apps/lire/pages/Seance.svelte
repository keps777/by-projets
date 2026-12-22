<script lang="ts">
  // La séance : le cadran, le livre ouvert, quatre façons de garder une pensée ; puis la page atteinte.
  import Coque from '../../commun/Coque.svelte';
  import { horloge } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Cadran from '../composants/Cadran.svelte';
  import Carte from '../composants/Carte.svelte';
  import Notes from '../composants/Notes.svelte';
  import FinSeance from './FinSeance.svelte';
  import { enCours, lecture, notesDuLivre } from '../depot.ts';
  import { TYPES } from '../logique.ts';
  import { SIGNES } from '../signes.ts';
  import { seance } from '../seance.svelte.ts';

  const l = $derived(lecture());
  const etat = $derived(seance.etat);
  const livre = $derived(etat && l.livres.find((b) => b.id === etat.livre));
  const notes = $derived(etat ? l.notes.filter((n) => etat.notes.includes(n.id)) : []);
  const question = $derived(livre ? notesDuLivre(l, livre.id).find((n) => n.type === 'question') : undefined);
  const secondes = $derived(seance.secondes(horloge.maintenant));
  const pause = $derived(seance.chrono === 'arret');
  const enPage = $derived(livre ? Math.max(livre.page + 1, ...notes.map((n) => n.page ?? 0)) : 0);

  let sorti = false;
  // Plus de chrono (validé ou annulé ailleurs) : retour à l'accueil.
  $effect(() => { if (seance.chrono === 'repos' && !sorti) routeur.aller('/lire', true); });

  let sur = $state(false);
  function annuler() {
    sorti = true;
    seance.annuler();
    dire(notes.length ? 'Séance annulée. Tes notes sont gardées.' : 'Séance annulée');
    routeur.aller('/lire', true);
  }
</script>

{#if etat && livre && etat.fin}
  <FinSeance {livre} {notes} {secondes} onsortie={(s) => (sorti = s)} />
{:else if etat && livre}
  <Coque titre={pause ? 'En pause.' : 'Lis.'} surtitre={livre.titre} retour="/lire"
    secondaire={{ label: pause ? 'Reprendre' : 'Pause', onclick: () => (pause ? seance.reprendre() : seance.pause()) }}
    action={{ label: 'J’ai fini', onclick: () => seance.terminer() }} ruban={false}>
    <span class="l-duo l-sanstitre l-centre" hidden></span>
    <Cadran {secondes} page={enPage} but={l.regle.minutes} {pause} />

    <svg class="ouvert" viewBox="0 0 392 106" aria-hidden="true">
      <path class="pages" d="M6 26Q100 2 196 26Q292 2 386 26V92Q292 70 196 94Q100 70 6 92Z" />
      <path d="M6 92v8Q100 78 196 102Q292 78 386 100v-8M196 26v76" />
      {#each [0, 15, 30] as d (d)}<path class="ligne" d="M26 {40 + d}Q100 {20 + d} 178 {40 + d}M214 {40 + d}Q292 {20 + d} 366 {40 + d}" />{/each}
    </svg>

    {#if question}
      <div class="question"><p class="l-sur">Ta question</p><p>{question.texte}</p></div>
    {/if}

    <div class="quatre" role="group" aria-label="Garder une pensée">
      {#each TYPES as t (t.id)}
        <a href="/lire/noter?type={t.id}"><span aria-hidden="true">{SIGNES[t.id]}</span><small>{t.nom}</small></a>
      {/each}
    </div>

    {#if notes.length}
      <section class="bloc">
        <p class="rubrique">Pendant cette séance</p>
        <Notes {l} {notes} source={false} />
      </section>
    {/if}
    <button type="button" class="lien gris bloc" onclick={() => (sur ? annuler() : (sur = true))}>{sur ? 'Toucher encore pour annuler la séance' : 'Annuler la séance'}</button>
  </Coque>
{:else if seance.chrono !== 'repos'}
  <Coque titre="Quel livre ?" surtitre="Un chrono CL tourne" retour="/lire" ruban={false}>
    <div class="l-pile">
      {#each enCours(l) as b (b.id)}
        <Carte signe="▯" sur="Page {b.page}{b.total ? ` sur ${b.total}` : ''}" titre={b.titre} onclick={() => seance.demarrer(b.id)} />
      {/each}
    </div>
    <a class="lien" href="/lire/ajouter">Ajouter un livre</a>
    <button type="button" class="lien gris bloc" onclick={annuler}>Annuler ce chrono</button>
  </Coque>
{/if}

<style>
  .ouvert { display: block; width: 100%; max-height: 12dvh; margin: 18px 0 0; }
  .ouvert path { fill: none; stroke: var(--milieu); }
  .ouvert .pages { fill: var(--cadre); stroke-width: 1.5; }
  .ouvert .ligne { stroke-width: 2; stroke-linecap: round; }
  .question { text-align: center; margin-top: 8px; }
  .question p { margin: 2px 0; }
  .question p:last-child { font-family: var(--serif); font-size: 22px; line-height: 1.3; }
  .quatre { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 18px; }
  .quatre a { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 76px; background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 14px; color: var(--encre); text-decoration: none; }
  .quatre span { font-family: var(--serif); font-size: 26px; line-height: 1; }
  .quatre small { font-size: 12px; color: var(--gris); }
</style>
