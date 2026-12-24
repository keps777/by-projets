<script lang="ts">
  import Coque from '../commun/Coque.svelte';
  import Signe from '../commun/Signe.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Outils from '../portails/Outils.svelte';
  import VoletModele from './VoletModele.svelte';
  import { composer, type Modele } from '../portails/demander.ts';
  import { liens, modeles } from '../portails/depot.ts';
  import { duPortail } from '../portails/liens.ts';
  import { copierEtOuvrir } from '../portails/ouvrir.ts';

  // Le brouillon et les choix restent sur l'appareil : on les retrouve en revenant de l'IA.
  const garde = (cle: string) => localStorage.getItem(`portails:${cle}`) ?? '';
  const garder = (cle: string, v: string) => { if (v) localStorage.setItem(`portails:${cle}`, v); else localStorage.removeItem(`portails:${cle}`); };

  let demande = $state(garde('brouillon'));
  let ia = $state(garde('ia'));
  let joint = $state(garde('modele'));
  let volet = $state<{ modele: Modele | null } | null>(null);
  $effect(() => garder('brouillon', demande));

  const ias = $derived(duPortail(liens(), 'demander'));
  const choisie = $derived(ias.find((l) => l.id === ia) ?? ias[0] ?? null);
  const tous = $derived(modeles());
  const modele = $derived(tous.find((m) => m.id === joint) ?? null);
  const texte = $derived(composer(demande, modele));

  const choisirIa = (id: string) => { ia = id; garder('ia', id); };
  const joindre = (id: string) => { joint = joint === id ? '' : id; garder('modele', joint); };

  async function envoyer() {
    if (!choisie) return;
    const copie = !!texte;
    if (!(await copierEtOuvrir(texte, choisie.url))) dire('Copie impossible : sélectionne le texte et copie-le.');
    else if (copie) dire(`Copié. Colle ta demande dans ${choisie.nom}.`);
  }
  const action = $derived(choisie
    ? { label: texte ? `Copier et ouvrir ${choisie.nom}` : `Ouvrir ${choisie.nom}`, onclick: () => void envoyer() }
    : { label: 'Ajouter une IA', onclick: () => routeur.aller('/demander/ajouter') });
</script>

<Coque relief titre="Que veux-tu savoir ?" surtitre="Demander" {action}>
  <div class="pile-papier">
    <span class="dessous bas" aria-hidden="true"></span>
    <span class="dessous haut" aria-hidden="true"></span>
    <div class="papier">
      <label for="demande">Écris ta demande une fois</label>
      <textarea id="demande" rows="3" placeholder="Ta question…" bind:value={demande}></textarea>
      <div class="sous">
        {#if modele}
          <button type="button" class="joint" onclick={() => joindre(modele.id)} aria-label="Retirer le modèle {modele.nom}">+ ton modèle « {modele.nom} » ✕</button>
        {:else}
          <span>Sans modèle</span>
        {/if}
        {#if demande}<button type="button" class="joint" onclick={() => (demande = '')}>Effacer</button>{/if}
      </div>
    </div>
  </div>

  <Outils portail="demander" titre="Envoyer à" choisi={choisie?.id ?? null} onchoisir={choisirIa} />

  <section aria-label="Modèles">
    <div class="tete">
      <h2>Modèles</h2>
      <span class="droite">{#if tous.length}<span>{tous.length}</span><button type="button" class="action" onclick={() => (volet = { modele: null })}>Nouveau</button>{/if}</span>
    </div>
    {#each tous as m (m.id)}
      <div class="epaisse rangee" class:inverse={m.id === modele?.id}>
        <button type="button" class="corps" aria-pressed={m.id === modele?.id} onclick={() => joindre(m.id)}>
          <Signe nom="carnet" />
          <span class="textes"><strong>{m.nom}</strong>{#if m.description}<small>{m.description}</small>{/if}</span>
        </button>
        <button type="button" class="rond" aria-label="Corriger le modèle {m.nom}" onclick={() => (volet = { modele: m })}><Signe nom="plume" taille={18} /></button>
      </div>
    {:else}
      <button type="button" class="epaisse ligne-carte" onclick={() => (volet = { modele: null })}>
        <Signe nom="plus" />
        <span class="corps"><strong>Nouveau modèle</strong><small>Garde ici les demandes que tu refais souvent.</small></span>
      </button>
    {/each}
  </section>
</Coque>

{#if volet}<VoletModele modele={volet.modele} onfermer={() => (volet = null)} />{/if}

<style>
  .pile-papier { position: relative; margin: 0 0 24px; }
  .dessous { position: absolute; height: 40px; border-radius: 0 0 22px 22px; }
  .dessous.bas { left: 20px; right: 20px; bottom: -16px; background: var(--moyen-3); }
  .dessous.haut { left: 10px; right: 10px; bottom: -8px; background: var(--moyen-1); }
  .papier { position: relative; padding: 20px 22px 12px; border-radius: 22px; background: var(--encre); color: var(--papier); }
  label { display: block; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.66; }
  textarea { box-sizing: border-box; width: 100%; margin-top: 10px; padding: 0; border: 0; background: transparent; color: inherit; resize: none; field-sizing: content; min-height: 98px; max-height: 260px; font: 400 25px/1.3 var(--serif); }
  textarea::placeholder { color: inherit; opacity: 0.45; }
  textarea:focus-visible { outline: none; }
  .papier:focus-within { box-shadow: 0 0 0 2px var(--rouge); }
  .sous { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 36px; font-size: 13px; opacity: 0.7; }
  .joint { min-height: 36px; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: left; }
  :global(.portails.demander section .touche[aria-pressed='true']) { background: var(--rouge-1); border-color: var(--rouge-1); color: var(--sur-rouge); box-shadow: 0 2px 0 var(--rouge-3); transform: translateY(4px); }
  .rangee.inverse small { color: inherit; opacity: 0.66; }
  .rangee.inverse .rond { color: inherit; }
</style>
