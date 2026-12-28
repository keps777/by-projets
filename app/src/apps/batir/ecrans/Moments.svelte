<script lang="ts">
  // Moments : le chemin des moments partagés, passés et prévus, et ce que j'en apprends.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Sentier from '../dessins/Sentier.svelte';
  import Note from '../composants/Note.svelte';
  import FormMoment from '../composants/FormMoment.svelte';
  import { chemin, dernierVecu, pasMontres, sousTitre } from '../chemin.ts';
  import { base, genre, moments, noterAppris, vivre } from '../magasin.ts';
  import type { Moment } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const pas = $derived(chemin(moments(), auj));
  let tout = $state(false);
  const montres = $derived(pasMontres(pas, tout));
  const prochain = $derived(pas.find((p) => p.etat === 'prochain'));
  const dernier = $derived(dernierVecu(pas));
  let forme = $state<Moment | 'nouveau' | null>(null);
  const ouvrir = (id: string) => { forme = pas.find((p) => p.moment.id === id)?.moment ?? null; };
</script>

<Coque relief surtitre="Moments" retour={genre() ? base() : null} titre="Votre chemin" action={{ label: 'Prévoir un moment', onclick: () => (forme = 'nouveau') }} onglets={onglets('moments')}>
  <Sentier pas={montres} {auj} onouvrir={ouvrir} />
  {#if !pas.length}<p class="discret vide-ligne">Une marche, un repas, un service ensemble : note ce que vous avez vécu et ce que vous prévoyez.</p>{/if}
  {#if montres.length < pas.length || tout}<div class="liens"><button type="button" class="lien" onclick={() => (tout = !tout)}>{tout ? 'Voir moins' : 'Voir tout le chemin'}</button></div>{/if}

  {#if prochain}
    <section class="epaisse" aria-label="Le prochain moment">
      <p class="rubrique">{prochain.aConfirmer ? 'À confirmer' : 'Le prochain moment'}</p>
      <p class="quoi">{prochain.moment.titre}</p>
      <p class="discret">{sousTitre(prochain, auj)}</p>
      {#if !prochain.moment.jour || prochain.moment.jour <= auj}<button type="button" class="lien" onclick={() => vivre(prochain.moment.id)}>C’est vécu</button>{/if}
      <button type="button" class="lien gris" onclick={() => ouvrir(prochain.moment.id)}>Modifier</button>
    </section>
  {/if}

  {#if dernier}
    {#key dernier.id}
      <Note titre="Après le dernier moment, j’ai appris…" valeur={dernier.appris} placeholder={dernier.titre} garder={((id: string) => (v: string) => noterAppris(id, v))(dernier.id)} />
    {/key}
  {/if}
</Coque>

<FormMoment moment={forme} onfermer={() => (forme = null)} />

<style>
  p { margin: 0; }
  .quoi { margin: 6px 0 2px; font-family: var(--serif); font-size: 21px; overflow-wrap: anywhere; }
  section .lien { margin-right: 18px; }
</style>
