<script lang="ts">
  // Me préparer : mes buts du mois, les limites que je garde, une question à lui poser un jour.
  import { lundiDe } from '@core/dates.ts';
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Rang from '../../composants/Rang.svelte';
  import { butsDuMois, cibleTitre } from '../../compagne.ts';
  import { buts, cocherBut, etapesEnOrdre, garderLimite, limites, mariage, questions } from '../../depot.ts';
  import { nomDe } from '../../logique.ts';
  import { base, prenom } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';
  import { CHAPITRES } from '../../propositions.ts';
  import { saisirBut, saisirLimite } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const duMois = $derived(butsDuMois(buts.tous(), auj));
  const mes = $derived(limites.tous().sort((a, b) => a.texte.localeCompare(b.texte, 'fr')));
  const cible = $derived(mariage().cible);
  const etapes = $derived(etapesEnOrdre());
  /** Les questions pas encore posées, chapitre après chapitre. */
  const aPoser = $derived.by(() => {
    const miennes = questions.tous();
    return CHAPITRES.flatMap((c) => [
      ...c.questions.map((texte, i) => ({ chapitre: c.nom, id: `s-${c.id}-${i}`, texte })).filter((q) => !miennes.some((m) => m.id === q.id)),
      ...miennes.filter((m) => m.chapitre === c.id).map((m) => ({ chapitre: c.nom, id: m.id, texte: m.texte }))
    ].filter((q) => !miennes.find((m) => m.id === q.id)?.posee));
  });
  let rang = $state(0), saisie = $state<Saisir | null>(null);
  const question = $derived(aPoser.length ? aPoser[rang % aPoser.length] : null);
</script>

<Coque relief surtitre={`${nomDe(prenom())} et Moi`} titre="Me préparer" action={{ label: 'Ajouter un but', onclick: () => (saisie = saisirBut()) }} onglets={onglets('preparer')}>
  <h2>Ce mois-ci</h2>
  <section class="epaisse" aria-label="Ce mois-ci">
    {#each duMois as b (b.id)}
      <Rang texte={b.texte} coche={!!b.fait} oncoche={() => cocherBut(b.id)} onouvrir={() => (saisie = saisirBut(b))} etiquette={b.domaine} />
    {/each}
    <button type="button" class="bt-ajout" onclick={() => (saisie = saisirBut())}>+ Définir un but</button>
  </section>

  <h2>Les limites que je garde</h2>
  <section class="epaisse" aria-label="Les limites que je garde">
    {#each mes as l (l.id)}
      <Rang texte={l.texte} coche={l.semaines.includes(lundiDe(auj))} oncoche={() => garderLimite(l.id)} onouvrir={() => (saisie = saisirLimite(l))} />
    {/each}
    <button type="button" class="bt-ajout" onclick={() => (saisie = saisirLimite())}>+ Écrire une limite</button>
  </section>
  {#if mes.length}<p class="discret vide-ligne">Coche celles que tu as gardées cette semaine.</p>{/if}

  <h2>Une question à lui poser un jour</h2>
  {#if question}
    <section class="epaisse inverse" aria-label="Une question à lui poser un jour">
      <p class="rubrique">Chapitre {question.chapitre.toLowerCase()}</p>
      <p class="bt-grand">{question.texte}</p>
      <button type="button" class="bt-sous" onclick={() => rang++}>Une autre question</button>
    </section>
  {:else}<p class="discret vide-ligne">Toutes les questions ont été posées.</p>{/if}

  <a class="epaisse ligne-carte" href={`${base()}/etapes`}>
    {#if cible}<span class="jour"><b>{cible.slice(0, 4)}</b><span>{cibleTitre(cible).split(' ')[0].slice(0, 4)}</span></span>
    {:else}<span class="pastille" aria-hidden="true">→</span>{/if}
    <span class="corps"><strong>Les étapes jusqu’au mariage</strong><small>{etapes.length ? etapes.map((e) => e.texte).join(' · ') : 'À écrire'}</small></span>
  </a>
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
