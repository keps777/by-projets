<script lang="ts">
  // La séance : le cadran, noter au passage ; puis la page atteinte.
  import Coque from '../../commun/Coque.svelte';
  import { horloge } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Cadran from '../composants/Cadran.svelte';
  import Carte from '../composants/Carte.svelte';
  import Notes from '../composants/Notes.svelte';
  import FinSeance from './FinSeance.svelte';
  import { enCours, lecture } from '../depot.ts';
  import { seance } from '../seance.svelte.ts';

  const l = $derived(lecture());
  const etat = $derived(seance.etat);
  const livre = $derived(etat && l.livres.find((b) => b.id === etat.livre));
  const notes = $derived(etat ? l.notes.filter((n) => etat.notes.includes(n.id)) : []);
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

    <a class="noter" href="/lire/noter">Noter (texte ou photo)</a>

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
  .noter { display: flex; align-items: center; justify-content: center; min-height: 54px; margin-top: 20px; flex: none; border-radius: 16px; border: 1px solid var(--encre); color: var(--encre); font-weight: 600; text-decoration: none; }
</style>
