<script lang="ts">
  // Le cahier : les questions qu'on me pose et ce que je retiens.
  import Coque from '../../commun/Coque.svelte';
  import Bulles from '../composants/Bulles.svelte';
  import Icone from '../composants/Icone.svelte';
  import Verrou from '../composants/Verrou.svelte';
  import { onglets } from '../onglets.ts';
  import { BASE, ecran } from '../etat.svelte.ts';
  import { notes } from '../depot.ts';
  import { compterQuestions, jourCourt } from '../logique.ts';
  import { questionDe } from '../contenu/questions.ts';
  import type { QuestionId } from '../modele.ts';

  const toutes = $derived(notes());
  const total = $derived(compterQuestions(toutes));
  const demandes = $derived(toutes.filter((n) => n.question).length);
  let choisie = $state<QuestionId | null>(null);
  const vues = $derived(choisie ? toutes.filter((n) => n.question === choisie) : toutes);
</script>

<Coque titre="On me demande" surtitre={`Cahier · ${demandes} ${demandes > 1 ? 'questions' : 'question'}`} onglets={onglets('cahier')}
  action={{ label: 'Écrire une note', onclick: () => { ecran.feuille = { type: 'note' }; } }}>
  <Verrou />
  <Bulles {total} {choisie} onchoisir={(q) => { choisie = choisie === q ? null : q; }} />
  {#if choisie}
    <p class="centre"><a class="lien" href={`${BASE}/question/${choisie}`}>Voir la réponse : {questionDe(choisie)?.titre}</a></p>
  {/if}

  <div class="pile">
    {#each vues as n (n.id)}
      {@const q = questionDe(n.question ?? undefined)}
      <button type="button" class="carte ligne" onclick={() => { ecran.feuille = { type: 'note', note: n }; }}>
        <span class="pastille"><Icone nom={q?.icone ?? 'rouleau'} taille={20} /></span>
        <span class="grand">
          <span class="entete petit"><span>{q?.court ?? (n.rencontre ? 'Rencontre' : 'Note')}</span><span>{jourCourt(n.jour)}</span></span>
          <span class="texte">{ecran.texte(n.texte) || (n.rencontre ? 'Une conversation.' : 'Question notée.')}</span>
        </span>
      </button>
    {:else}
      <p class="centre discret">{choisie ? 'Rien de noté sur cette question.' : 'Après une conversation, note la question posée : tu sauras quoi travailler.'}</p>
    {/each}
  </div>
  <p class="centre petit seul">Pour toi seul, dans ton compte.</p>
</Coque>

<style>
  .pile { margin-top: 10px; }
  .entete { display: flex; justify-content: space-between; gap: 8px; }
  .texte { display: block; font-family: var(--serif); font-size: 18px; line-height: 1.3; margin-top: 3px; white-space: pre-line; }
  a.lien { display: inline-block; }
  .seul { margin: 14px 0 0; }
</style>
