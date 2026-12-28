<script lang="ts">
  // Des questions à lui poser, chapitre par chapitre ; sa réponse se note le jour venu.
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Rang from '../../composants/Rang.svelte';
  import { questions } from '../../depot.ts';
  import { nomDe } from '../../logique.ts';
  import { base, prenom } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';
  import { CHAPITRES } from '../../propositions.ts';
  import type { Question } from '../../liens-modele.ts';
  import { saisirQuestion } from './saisies.ts';

  let chapitre = $state(CHAPITRES[0].id);
  const courant = $derived(CHAPITRES.find((c) => c.id === chapitre)!);
  const lignes = $derived.by(() => {
    const miennes = questions.tous();
    const proposees = courant.questions.map((texte, i): Question => miennes.find((m) => m.id === `s-${courant.id}-${i}`) ?? { id: `s-${courant.id}-${i}`, chapitre: courant.id, texte, reponse: '' });
    return [...proposees, ...miennes.filter((m) => m.chapitre === courant.id && !m.id.startsWith('s-'))];
  });
  let saisie = $state<Saisir | null>(null);
  const basculer = (q: Question) => questions.garder({ ...q, posee: q.posee ? undefined : aujourdhui() });
  const ouvrir = (q?: Question) => { saisie = saisirQuestion(courant.id, q, !q?.id.startsWith('s-')); };
</script>

<Coque relief surtitre={`${nomDe(prenom())} et Moi`} titre="Questions" action={{ label: 'Ajouter ma question', onclick: () => ouvrir() }} onglets={onglets('questions')}>
  <div class="bt-chapitres" role="group" aria-label="Chapitre">
    {#each CHAPITRES as c (c.id)}<button type="button" class="puce" aria-pressed={chapitre === c.id} onclick={() => (chapitre = c.id)}>{c.nom}</button>{/each}
  </div>
  <section class="epaisse" aria-label={`Chapitre ${courant.nom}`}>
    {#each lignes as q (q.id)}
      <Rang texte={q.texte} coche={!!q.posee} oncoche={() => basculer(q)} onouvrir={() => ouvrir(q)} petit={q.reponse} />
    {/each}
  </section>
  <p class="discret vide-ligne">Coche une question quand tu la lui as posée ; touche-la pour la corriger ou noter sa réponse.</p>
  <div class="liens"><a class="lien" href={`${base()}/connaitre`}>Les 40 questions pour se connaître</a></div>
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />

<style>
  .bt-chapitres { display: flex; flex-wrap: wrap; gap: 8px; margin: -6px 0 16px; }
  .bt-chapitres .puce { min-height: 40px; }
</style>
