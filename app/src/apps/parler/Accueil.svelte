<script lang="ts">
  import Coque from '../commun/Coque.svelte';
  import Signe from '../commun/Signe.svelte';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Outils from '../portails/Outils.svelte';
  import Table from './Table.svelte';
  import VoletProche from './VoletProche.svelte';
  import { lienTel, lienWhatsApp } from '../portails/adresses.ts';
  import { noterContact, proches } from '../portails/depot.ts';
  import { ouvrir } from '../portails/ouvrir.ts';
  import { depuis, enRouge, parAttente, type Proche } from '../portails/proches.ts';

  let choix = $state<string | null>(null);
  let volet = $state<{ proche: Proche | null } | null>(null);
  /** Pour annuler le dernier « on s'est parlé ». */
  let avant = $state<{ id: string; dernier: string | null } | null>(null);

  const jour = $derived(aujourdhui());
  const tous = $derived(parAttente(proches()));
  const rouge = $derived(enRouge(tous, jour));
  const p = $derived(tous.find((x) => x.id === choix) ?? tous[0] ?? null);
  const whatsApp = $derived(p ? lienWhatsApp(p.tel) : null);
  const ecrire = $derived(p ? whatsApp ?? lienTel(p.tel, 'sms') : null);
  const appel = $derived(p ? lienTel(p.tel) : null);

  function completer(message: string) {
    if (p) volet = { proche: p };
    dire(message);
  }
  const SANS = 'Ajoute son numéro pour écrire ou appeler.';
  const INDICATIF = 'Pour WhatsApp, ajoute l’indicatif : +…';
  const action = $derived(p
    ? { label: `Écrire à ${p.prenom}`, onclick: () => { if (ecrire) ouvrir(ecrire); else completer(SANS); } }
    : { label: 'Ajouter quelqu’un', onclick: () => (volet = { proche: null }) });

  function parle(x: Proche) {
    avant = { id: x.id, dernier: x.dernier };
    // La personne reste affichée, même si une autre passe en tête de l'attente.
    choix = x.id;
    noterContact(x.id, jour);
  }
  function annuler() {
    if (avant) noterContact(avant.id, avant.dernier);
    avant = null;
  }
</script>

<Coque relief titre="À qui penses-tu ?" surtitre="Parler" {action}>
  <Table proches={tous} {rouge} choisi={p?.id ?? null} onchoisir={(id) => (choix = id)} onajouter={() => (volet = { proche: null })} />

  {#if p}
    <div class="epaisse fiche">
      <div class="entete-carte">
        <span class="grand">{p.prenom}</span>
        <span class="cote" class:alerte={p.id === rouge?.id}>{depuis(p.dernier, jour)}</span>
      </div>
      <p class="petit note">{p.note ? `La dernière fois : ${p.note}` : 'Pas encore de note.'}</p>
      <div class="actions-carte">
        {#if avant?.id === p.id}
          <button type="button" class="action" onclick={annuler}>Annuler</button>
        {:else if p.dernier !== jour}
          <button type="button" class="action" onclick={() => parle(p)}>On s’est parlé aujourd’hui</button>
        {/if}
        <button type="button" class="action gris" onclick={() => (volet = { proche: p })}>Modifier</button>
      </div>
    </div>

    <div class="clavier" style="--col: 3">
      {#if ecrire}
        <a class="touche active" href={ecrire} target={whatsApp ? '_blank' : undefined} rel="noopener noreferrer"><Signe nom="bulle" />Écrire</a>
      {:else}
        <button type="button" class="touche active" onclick={() => completer(SANS)}><Signe nom="bulle" />Écrire</button>
      {/if}
      {#if appel}
        <a class="touche" href={appel} rel="noopener noreferrer"><Signe nom="combine" />Appeler</a>
      {:else}
        <button type="button" class="touche" onclick={() => completer(SANS)}><Signe nom="combine" />Appeler</button>
      {/if}
      {#if whatsApp}
        <a class="touche" href={whatsApp} target="_blank" rel="noopener noreferrer"><Signe nom="micro" />Vocal</a>
      {:else}
        <button type="button" class="touche" onclick={() => completer(p.tel ? INDICATIF : SANS)}><Signe nom="micro" />Vocal</button>
      {/if}
    </div>
  {:else}
    <div class="epaisse">
      <p class="vide">Personne autour de la table pour le moment. Assois ceux que tu ne veux pas perdre : celui qui attend le plus passera en rouge.</p>
    </div>
  {/if}

  <Outils portail="parler" titre="Mes messageries" />

  {#if tous.length}
    <section aria-label="Mes proches">
      <div class="tete">
        <h2>Mes proches</h2>
        <span class="droite"><span>{tous.length}</span><button type="button" class="action" onclick={() => (volet = { proche: null })}>Ajouter quelqu’un</button></span>
      </div>
      {#each tous as x (x.id)}
        <div class="epaisse rangee">
          <button type="button" class="corps" aria-pressed={x.id === p?.id} onclick={() => { choix = x.id; document.querySelector('.portails .defile')?.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span class="pastille" class:rouge={x.id === rouge?.id}>{x.prenom.charAt(0).toUpperCase()}</span>
            <span class="textes"><strong>{x.prenom}</strong><small>{depuis(x.dernier, jour)}</small></span>
          </button>
          <button type="button" class="rond" aria-label="Corriger {x.prenom}" onclick={() => (volet = { proche: x })}><Signe nom="plume" taille={18} /></button>
        </div>
      {/each}
    </section>
  {/if}
</Coque>

{#if volet}<VoletProche proche={volet.proche} {jour} onfermer={() => (volet = null)} onajoute={(id) => (choix = id)} />{/if}

<style>
  .fiche { margin-top: 2px; }
  .note { margin: 6px 0 0; line-height: 1.45; overflow-wrap: anywhere; }
  .rangee .pastille { width: 40px; height: 40px; font-size: 18px; }
</style>
