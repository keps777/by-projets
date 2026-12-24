<script lang="ts">
  import Coque from '../commun/Coque.svelte';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Outils from '../portails/Outils.svelte';
  import Pile from './Pile.svelte';
  import Reunions from './Reunions.svelte';
  import VoletTravail from './VoletTravail.svelte';
  import { changerTravail, liens, travaux } from '../portails/depot.ts';
  import { court, enCours, finis, outilDe, type Travail } from '../portails/ouvrage.ts';
  import { ouvrir } from '../portails/ouvrir.ts';

  let choix = $state<string | null>(null);
  let volet = $state<{ travail: Travail | null } | null>(null);
  let voirFinis = $state(false);

  const jour = $derived(aujourdhui());
  const tous = $derived(travaux());
  const ouverts = $derived(enCours(tous));
  const termines = $derived(finis(tous));
  const t = $derived(ouverts.find((x) => x.id === choix) ?? ouverts[0] ?? null);
  /** Le travail choisi passe au sommet de la pile. */
  const pile = $derived(t ? [t, ...ouverts.filter((x) => x.id !== t.id)] : []);
  const outils = $derived(liens());

  function reprendre(x: Travail) {
    choix = x.id;
    if (!x.lien) { volet = { travail: x }; dire('Ajoute son lien pour le reprendre d’un appui.'); return; }
    ouvrir(x.lien);
    changerTravail(x.id, { touche: Date.now() });
  }
  const action = $derived(t
    ? { label: `Reprendre ${court(t.nom, 24)}`, onclick: () => reprendre(t) }
    : { label: 'Poser un travail', onclick: () => (volet = { travail: null }) });
</script>

<Coque relief titre="Reprends où tu étais" surtitre="Travailler" {action}>
  <Pile travaux={pile} onchoisir={(id) => (choix = id)} onajouter={() => (volet = { travail: null })} />

  {#if t}
    <div class="epaisse">
      <div class="entete-carte"><span class="grand">{t.nom}</span><span class="cote">{outilDe(t.lien, outils)}</span></div>
      <p class="petit note">{t.note ? `Ta note : « ${t.note} »` : 'Pas encore de note.'}</p>
      <div class="actions-carte">
        <button type="button" class="action" onclick={() => (volet = { travail: t })}>Modifier</button>
        <button type="button" class="action gris" onclick={() => { changerTravail(t.id, { fini: true }); choix = null; dire('Terminé. Tu le retrouves plus bas.'); }}>C’est terminé</button>
        <button type="button" class="action gris" onclick={() => (volet = { travail: null })}>Nouveau travail</button>
      </div>
    </div>
  {:else}
    <div class="epaisse">
      <p class="vide">Pose ici ce que tu as en cours, avec son lien et une note « où j’en étais ».</p>
      {#if termines.length}<div class="actions-carte"><button type="button" class="action" onclick={() => (volet = { travail: null })}>Nouveau travail</button></div>{/if}
    </div>
  {/if}

  <Reunions {jour} />
  <Outils portail="travailler" titre="Mes outils" />

  {#if termines.length || ouverts.length > 1}
    <section aria-label="Mes travaux">
      <div class="tete"><h2>Mes travaux</h2><span class="droite">{ouverts.length} en cours</span></div>
      {#each ouverts.filter((x) => x.id !== t?.id) as x (x.id)}
        <div class="epaisse rangee">
          <button type="button" class="corps" onclick={() => (choix = x.id)}>
            <span class="textes"><strong>{x.nom}</strong>{#if x.note}<small>{court(x.note, 80)}</small>{/if}</span>
          </button>
          <button type="button" class="action" onclick={() => (volet = { travail: x })} aria-label="Corriger {x.nom}">Modifier</button>
        </div>
      {/each}
      {#if termines.length}
        <p class="petit"><button type="button" class="action gris" aria-expanded={voirFinis} onclick={() => (voirFinis = !voirFinis)}>Terminés ({termines.length})</button></p>
        {#if voirFinis}
          {#each termines as x (x.id)}
            <div class="epaisse rangee">
              <button type="button" class="corps" onclick={() => (volet = { travail: x })} aria-label="Corriger {x.nom}"><span class="textes"><strong>{x.nom}</strong></span></button>
              <button type="button" class="action" onclick={() => changerTravail(x.id, { fini: false, touche: Date.now() })}>Rouvrir</button>
            </div>
          {/each}
        {/if}
      {/if}
    </section>
  {/if}
</Coque>

{#if volet}<VoletTravail travail={volet.travail} onfermer={() => (volet = null)} onajoute={(id) => (choix = id)} />{/if}

<style>
  .note { margin: 6px 0 0; line-height: 1.45; overflow-wrap: anywhere; white-space: pre-line; }
  .rangee { padding-right: 16px; }
</style>
