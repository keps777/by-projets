<script lang="ts">
  import Coque from '../commun/Coque.svelte';
  import Signe from '../commun/Signe.svelte';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Outils from '../portails/Outils.svelte';
  import Etabli from './Etabli.svelte';
  import VoletCreation from './VoletCreation.svelte';
  import { changerCreation, creations, liens } from '../portails/depot.ts';
  import { duPortail } from '../portails/liens.ts';
  import { court, enCours, finis, quand, type Creation } from '../portails/ouvrage.ts';
  import { ouvrir } from '../portails/ouvrir.ts';

  let choix = $state<string | null>(null);
  let volet = $state<{ creation: Creation | null } | null>(null);
  let voirFinies = $state(false);

  const jour = $derived(aujourdhui());
  const ateliers = $derived(duPortail(liens(), 'creer'));
  const toutes = $derived(creations());
  const ouvertes = $derived(enCours(toutes));
  const terminees = $derived(finis(toutes));
  const c = $derived(ouvertes.find((x) => x.id === choix) ?? ouvertes[0] ?? null);

  const atelierDe = (x: Creation) => ateliers.find((a) => a.id === x.atelier) ?? null;
  const detail = (x: Creation) => [atelierDe(x)?.nom, x.echeance ? (x.echeance < jour ? `en retard (${quand(x.echeance, jour).toLowerCase()})` : quand(x.echeance, jour)) : ''].filter(Boolean).join(' · ');

  function reprendre(x: Creation) {
    choix = x.id;
    const url = x.lien || atelierDe(x)?.url;
    if (!url) { volet = { creation: x }; dire('Choisis son atelier ou ajoute son lien.'); return; }
    ouvrir(url);
    changerCreation(x.id, { touche: Date.now() });
  }
  const action = $derived(c
    ? { label: `Reprendre ${court(c.nom, 24)}`, onclick: () => reprendre(c) }
    : { label: 'Nouvelle création', onclick: () => (volet = { creation: null }) });
  /** Toucher un cran avance jusqu'à lui ; toucher le dernier cran rempli recule d'un. */
  const cran = (x: Creation, n: number) => { choix = x.id; changerCreation(x.id, { etape: x.etape === n ? n - 1 : n }); };
</script>

<Coque relief titre="Sur ton établi" surtitre="Créer" {action}>
  <Etabli creation={c} nombre={ouvertes.length} onajouter={() => (volet = { creation: null })} />

  {#each ouvertes as x (x.id)}
    <div class="epaisse chantier" role="group" aria-label={x.nom}>
      <button type="button" class="titre-chantier" aria-pressed={x.id === c?.id} onclick={() => (choix = x.id)}>
        <span class="nom">{x.nom}</span><span class="cote">{detail(x)}</span>
      </button>
      <div class="crans">
        {#each [1, 2, 3, 4] as n (n)}
          <button type="button" class="cran" class:fait={n <= x.etape} class:ici={x.id === c?.id && n === x.etape} aria-label="Étape {n} sur 4" aria-pressed={n <= x.etape} onclick={() => cran(x, n)}><span></span></button>
        {/each}
      </div>
      {#if x.note}<p class="petit note">{x.note}</p>{/if}
      <div class="actions-carte">
        <button type="button" class="action" onclick={() => (volet = { creation: x })}>Modifier</button>
        <button type="button" class="action gris" onclick={() => { changerCreation(x.id, { fini: true }); choix = null; dire('Terminée. Tu la retrouves plus bas.'); }}>C’est terminé</button>
      </div>
    </div>
  {:else}
    <div class="epaisse"><p class="vide">Pose ici ce que tu fabriques : une affiche, une vidéo, un visuel. Tu suivras son avancement en quatre crans.</p></div>
  {/each}

  {#if toutes.length}
    <button type="button" class="epaisse ligne-carte" onclick={() => (volet = { creation: null })}><Signe nom="plus" /><span class="corps"><strong>Nouvelle création</strong></span></button>
  {/if}
  {#if terminees.length}
    <p class="petit"><button type="button" class="action gris" aria-expanded={voirFinies} onclick={() => (voirFinies = !voirFinies)}>Terminées ({terminees.length})</button></p>
    {#if voirFinies}
      {#each terminees as x (x.id)}
        <div class="epaisse rangee">
          <button type="button" class="corps" onclick={() => (volet = { creation: x })} aria-label="Corriger {x.nom}"><span class="textes"><strong>{x.nom}</strong></span></button>
          <button type="button" class="action" onclick={() => changerCreation(x.id, { fini: false, touche: Date.now() })}>Rouvrir</button>
        </div>
      {/each}
    {/if}
  {/if}

  <Outils portail="creer" titre="Mes ateliers" />
</Coque>

{#if volet}<VoletCreation creation={volet.creation} {ateliers} onfermer={() => (volet = null)} onajoute={(id) => (choix = id)} />{/if}

<style>
  .chantier { padding-bottom: 14px; }
  .titre-chantier { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; width: 100%; min-height: 32px; padding: 0; border: 0; background: none; color: inherit; text-align: left; }
  .nom { font: 500 21px/1.2 var(--serif); min-width: 0; overflow-wrap: anywhere; }
  .cote { flex: none; max-width: 50%; font: 12px var(--sans); color: var(--gris); text-align: right; }
  .crans { display: flex; gap: 6px; margin: -4px 0; }
  .cran { flex: 1; height: 40px; padding: 0; border: 0; background: none; display: flex; align-items: center; }
  .cran span { display: block; width: 100%; height: 8px; border-radius: 4px; background: var(--r-creux); box-shadow: inset 0 0 0 1px var(--r-bord); }
  .cran.fait span { background: var(--encre); box-shadow: none; }
  .cran.ici span { background: var(--rouge); }
  .note { margin: 0; overflow-wrap: anywhere; white-space: pre-line; }
  .chantier .actions-carte { margin-top: 8px; }
  .rangee { padding-right: 16px; }
</style>
