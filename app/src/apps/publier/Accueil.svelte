<script lang="ts">
  import Coque from '../commun/Coque.svelte';
  import Signe from '../commun/Signe.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Outils from '../portails/Outils.svelte';
  import Portes from './Portes.svelte';
  import Semaine from './Semaine.svelte';
  import VoletIdee from './VoletIdee.svelte';
  import { cocher, enregistrerSujet, idees, liens, publications, publierIdee, sujet } from '../portails/depot.ts';
  import { duPortail } from '../portails/liens.ts';
  import { court, quand } from '../portails/ouvrage.ts';
  import { copierEtOuvrir } from '../portails/ouvrir.ts';
  import { aPublier, ideeDuJour, semaine, type Idee, type Porte } from '../portails/publier.ts';

  let porte = $state<Porte>('publier');
  let reseau = $state(localStorage.getItem('portails:reseau') ?? '');
  let choisie = $state<string | null>(null);
  let volet = $state<{ idee: Idee | null } | null>(null);
  let voirPubliees = $state(false);
  let champSujet = $state<HTMLTextAreaElement>();

  const jour = $derived(aujourdhui());
  const reseaux = $derived(duPortail(liens(), 'publier'));
  const r = $derived(reseaux.find((l) => l.id === reseau) ?? reseaux[0] ?? null);
  const toutes = $derived(idees());
  const pretes = $derived(aPublier(toutes));
  const idee = $derived(ideeDuJour(toutes, jour, choisie));
  const autres = $derived(pretes.filter((i) => i.id !== idee?.id));
  const publiees = $derived(toutes.filter((i) => i.publiee).sort((a, b) => b.publiee!.localeCompare(a.publiee!)));
  const jours = $derived(semaine(jour, publications()));
  const nb = $derived(jours.filter((j) => j.publie).length);
  const but = $derived(sujet());
  const sous = $derived({
    publier: pretes.length ? `${pretes.length} idée${pretes.length > 1 ? 's' : ''} prête${pretes.length > 1 ? 's' : ''}` : 'aucune idée',
    repondre: 'tes messages',
    regarder: but ? 'un sujet' : 'sans sujet'
  });

  const choisirReseau = (id: string) => { reseau = id; localStorage.setItem('portails:reseau', id); };

  async function aller(texte: string) {
    if (!r) return;
    if (!(await copierEtOuvrir(texte, r.url))) dire('Copie impossible : copie le texte à la main.');
    else if (texte) dire(`Copié. Colle-le dans ${r.nom}.`);
  }
  const action = $derived.by(() => {
    if (!r) return { label: 'Ajouter un réseau', onclick: () => routeur.aller('/publier/ajouter') };
    if (porte === 'repondre') return { label: `Ouvrir ${r.nom} pour répondre`, onclick: () => void aller('') };
    if (porte === 'regarder') return but
      ? { label: `Copier le sujet et ouvrir ${r.nom}`, onclick: () => void aller(but) }
      : { label: 'Dire ce que je viens voir', onclick: () => champSujet?.focus() };
    return idee
      ? { label: `Copier l’idée et ouvrir ${r.nom}`, onclick: () => void aller(idee.texte) }
      : { label: 'Noter une idée', onclick: () => (volet = { idee: null }) };
  });
  const titreIdee = $derived(!idee?.prevu ? 'Ton idée' : idee.prevu === jour ? 'Ton idée du jour' : `Ton idée · ${quand(idee.prevu, jour)}`);
</script>

<Coque relief titre="Tu viens pour quoi ?" surtitre="Publier" {action}>
  <Portes {porte} {sous} onchoisir={(p) => (porte = p)} />

  <section aria-label="Ta semaine">
    <div class="tete"><h2>Ta semaine</h2><span class="droite">{nb} publication{nb > 1 ? 's' : ''}</span></div>
    <Semaine {jours} oncocher={(j) => cocher(j)} />
  </section>

  {#if porte === 'publier'}
    {#if idee}
      <div class="epaisse inverse">
        <p class="rubrique">{titreIdee}</p>
        <p class="texte-idee">{idee.texte}</p>
        <div class="actions-carte encre">
          <button type="button" class="action" onclick={() => { publierIdee(idee.id, jour); choisie = null; dire('Noté : publié aujourd’hui'); }}>C’est publié</button>
          <button type="button" class="action" onclick={() => (volet = { idee })}>Modifier</button>
        </div>
      </div>
    {:else}
      <div class="epaisse"><p class="vide">Aucune idée en attente. Note la prochaine : elle sera là quand tu viendras publier.</p></div>
    {/if}
  {:else if porte === 'repondre'}
    <div class="epaisse"><p class="vide">Réponds à ceux qui t’ont écrit, puis referme. Choisis le réseau ci-dessous.</p></div>
  {:else}
    <div class="sujet">
      <label class="rubrique" for="sujet">Tu viens voir quoi ?</label>
      <textarea id="sujet" class="champ" rows="2" maxlength="200" placeholder="Un sujet, puis tu fermes" value={but} bind:this={champSujet} onchange={(e) => enregistrerSujet(e.currentTarget.value)}></textarea>
    </div>
  {/if}

  <Outils portail="publier" titre="Mes réseaux" choisi={r?.id ?? null} onchoisir={choisirReseau} />

  {#if porte === 'publier'}
    <section aria-label="Mes idées">
      <div class="tete"><h2>Mes idées</h2><span class="droite"><span>{pretes.length}</span><button type="button" class="action" onclick={() => (volet = { idee: null })}>Nouvelle idée</button></span></div>
      {#each autres as i (i.id)}
        <div class="epaisse rangee">
          <button type="button" class="corps" onclick={() => (choisie = i.id)} aria-label="Choisir l’idée : {i.texte}">
            <Signe nom="etincelle" />
            <span class="textes"><strong>{court(i.texte, 90)}</strong>{#if i.prevu}<small>{quand(i.prevu, jour)}</small>{/if}</span>
          </button>
          <button type="button" class="rond" aria-label="Corriger l’idée : {i.texte}" onclick={() => (volet = { idee: i })}><Signe nom="plume" taille={18} /></button>
        </div>
      {/each}
      {#if publiees.length}
        <p class="petit"><button type="button" class="action gris" aria-expanded={voirPubliees} onclick={() => (voirPubliees = !voirPubliees)}>Publiées ({publiees.length})</button></p>
        {#if voirPubliees}
          {#each publiees as i (i.id)}
            <div class="epaisse rangee">
              <button type="button" class="corps" onclick={() => (volet = { idee: i })}>
                <Signe nom="oui" />
                <span class="textes"><strong>{court(i.texte, 90)}</strong><small>Publiée · {quand(i.publiee!, jour)}</small></span>
              </button>
            </div>
          {/each}
        {/if}
      {/if}
    </section>
  {/if}
</Coque>

{#if volet}<VoletIdee idee={volet.idee} onfermer={() => (volet = null)} />{/if}

<style>
  .texte-idee { margin: 8px 0 0; font: 500 21px/1.3 var(--serif); white-space: pre-line; overflow-wrap: anywhere; }
  .rubrique { margin: 0; }
  .encre .action { color: inherit; }
  .sujet { margin: 0 0 16px; }
  .sujet label { display: block; margin-bottom: 8px; }
  .sujet textarea { font-family: var(--sans); resize: none; }
</style>
