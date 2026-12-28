<script lang="ts">
  // La prochaine rencontre, mes questions pour lui, ce qu'il m'a dit, ce que j'en ai fait.
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Rang from '../../composants/Rang.svelte';
  import { consignes, demandes, dits, enFaireUneConsigne, fixerRencontre, prochaineRencontre } from '../../depot.ts';
  import { obeissance, quandRencontre } from '../../dirigeant.ts';
  import { badge, jourEnMots, nomDe } from '../../logique.ts';
  import { prenom } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';
  import { saisirDemande, saisirDit } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const jour = $derived(prochaineRencontre());
  /** Ce qui reste à demander, puis les dernières posées. */
  const mesQuestions = $derived.by(() => {
    const l = demandes.tous().sort((a, b) => a.cree.localeCompare(b.cree));
    return [...l.filter((q) => !q.posee), ...l.filter((q) => q.posee).sort((a, b) => b.posee!.localeCompare(a.posee!)).slice(0, 3)];
  });
  const paroles = $derived(dits.tous().sort((a, b) => b.jour.localeCompare(a.jour)));
  const bilan = $derived(obeissance(consignes.tous()));
  let saisie = $state<Saisir | null>(null), tout = $state(false);

  const fixer = () => {
    saisie = { titre: 'Prochaine rencontre', champs: [{ cle: 'jour', label: 'Quel jour', type: 'jour', valeur: jour }], garder: (v) => fixerRencontre(v.jour), retirer: jour ? () => fixerRencontre('') : undefined };
  };
  const basculer = (id: string) => { const q = demandes.un(id); if (q) demandes.garder({ ...q, posee: q.posee ? undefined : auj }); };
</script>

<Coque relief surtitre={`${nomDe(prenom())} et Moi`} titre="Nos rencontres" action={{ label: 'Noter ce qu’il vient de me dire', onclick: () => (saisie = saisirDit()) }} onglets={onglets('rencontres')}>
  <button type="button" class="epaisse ligne-carte" onclick={fixer}>
    {#if jour}{@const b = badge(jour, auj)}<span class="jour ici"><b>{b.haut}</b><span>{b.bas}</span></span>
    {:else}<span class="pastille" aria-hidden="true">+</span>{/if}
    <span class="corps"><strong>Prochaine rencontre</strong><small>{jour ? quandRencontre(jour, auj) : 'Choisir le jour'}</small></span>
  </button>

  <h2>Mes questions pour lui</h2>
  <section class="epaisse" aria-label="Mes questions pour lui">
    {#each mesQuestions as q (q.id)}
      <Rang texte={q.texte} coche={!!q.posee} oncoche={() => basculer(q.id)} onouvrir={() => (saisie = saisirDemande(q))} />
    {/each}
    <button type="button" class="bt-ajout" onclick={() => (saisie = saisirDemande())}>+ Ajouter une question</button>
  </section>

  <h2>Ce qu’il m’a dit</h2>
  {#each tout ? paroles : paroles.slice(0, 2) as d (d.id)}
    <figure class="epaisse">
      <button type="button" class="bt-mots" onclick={() => (saisie = saisirDit(d))}>« {d.texte} »</button>
      <figcaption>Le {jourEnMots(d.jour, auj)}
        {#if d.consigne && consignes.un(d.consigne)} · devenue une consigne
        {:else}· <button type="button" class="lien" onclick={() => enFaireUneConsigne(d.id)}>En faire une consigne</button>{/if}
      </figcaption>
    </figure>
  {:else}
    <p class="discret vide-ligne">Note ses paroles tant qu’elles sont fraîches ; tu pourras en faire une consigne.</p>
  {/each}
  {#if paroles.length > 2}<div class="liens"><button type="button" class="lien" onclick={() => (tout = !tout)}>{tout ? 'Voir moins' : 'Voir tout'}</button></div>{/if}

  {#if bilan.total}
    <section class="epaisse" aria-label="Obéissance">
      <p class="rubrique">Obéissance</p>
      <div class="bt-mesure"><span class="bt-fin">{bilan.faites}/{bilan.total}</span><div class="bt-barre"><i style:width={`${(100 * bilan.faites) / bilan.total}%`}></i></div><span class="bt-fin">consignes faites</span></div>
    </section>
  {/if}
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />

<style>
  figure.epaisse { margin: 0 0 16px; }
  .bt-mots { display: block; width: 100%; padding: 0; border: 0; background: none; color: var(--encre); font: 19px/1.4 var(--serif); text-align: left; overflow-wrap: anywhere; cursor: pointer; }
  figcaption .lien { font-size: 12px; min-height: 32px; }
</style>
