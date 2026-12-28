<script lang="ts">
  // Promesses : le mur, ce qui reste à tenir, ce qui est tenu.
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Mur from '../dessins/Mur.svelte';
  import FormPromesse from '../composants/FormPromesse.svelte';
  import FormReport from '../composants/FormReport.svelte';
  import FormPrevenir from '../composants/FormPrevenir.svelte';
  import { aTenir, tenues } from '../chemin.ts';
  import { badge, jourEnMots, nomDe, pluriel, dans } from '../logique.ts';
  import { base, genre, prenom, promesses, rouvrir, tenir } from '../magasin.ts';
  import type { Promesse } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const nom = $derived(nomDe(prenom()));
  const liste = $derived(promesses());
  const attente = $derived(aTenir(liste));
  const faites = $derived(tenues(liste));
  let selection = $state(''), derniere = $state(''), tout = $state(false);
  const choisie = $derived(attente.find((p) => p.id === selection) ?? attente[0]);
  const justeTenue = $derived(faites.find((p) => p.id === derniere));
  const titre = $derived(liste.length ? `${faites.length} sur ${liste.length} ${faites.length > 1 ? 'tenues' : 'tenue'}` : 'Une parole, puis un geste');

  let forme = $state<Promesse | 'nouveau' | null>(null);
  let report = $state<Promesse | null>(null), message = $state<Promesse | null>(null);

  const detail = (p: Promesse) => [
    !p.jour ? 'Sans date' : p.jour < auj ? `Date passée : ${jourEnMots(p.jour, auj)}` : p.jour === auj ? 'Pour aujourd’hui' : `Pour le ${jourEnMots(p.jour, auj)}`,
    p.reports ? `reportée ${p.reports} fois` : ''
  ].filter(Boolean).join(' · ');
  /** La promesse reste choisie même si le report la déplace dans la liste. */
  function agir(quoi: 'reporter' | 'prevenir') {
    if (!choisie) return;
    selection = choisie.id;
    if (quoi === 'reporter') report = choisie;
    else message = choisie;
  }
  function tenue() {
    if (!choisie) return;
    derniere = choisie.id;
    tenir(choisie.id);
  }
</script>

<Coque relief surtitre="Promesses" retour={genre() ? base() : null} {titre} action={{ label: 'Ajouter une promesse', onclick: () => (forme = 'nouveau') }} onglets={onglets('promesses')}>
  <Mur promesses={liste} choisie={choisie?.id ?? ''} {auj} />
  {#if !liste.length}<p class="discret vide-ligne">Une promesse tenue pose une brique. Commence petit : un appel, un livre rendu, une heure donnée.</p>{/if}
  {#if justeTenue}<p class="discret vide-ligne" role="status">Tenue. Une brique de plus. <button type="button" class="lien" onclick={() => { rouvrir(justeTenue.id); derniere = ''; }}>Annuler</button></p>{/if}

  {#if attente.length}
    <h2>À tenir</h2>
    {#each attente as p (p.id)}
      {@const b = p.jour ? badge(p.jour, auj) : null}
      <button type="button" class="epaisse ligne-carte" class:choisie={p.id === choisie?.id} aria-pressed={p.id === choisie?.id} onclick={() => (selection = p.id)}>
        {#if b}<span class="jour" class:ici={p.jour! <= auj}><b>{b.haut}</b><span>{b.bas}</span></span>
        {:else}<span class="pastille" aria-hidden="true">·</span>{/if}
        <span class="corps"><strong>{p.texte}</strong><small>{detail(p)}</small></span>
      </button>
    {/each}
    <div class="clavier" style="--col: 3">
      <button type="button" class="touche active" onclick={tenue}><Signe nom="oui" />Tenue</button>
      <button type="button" class="touche" onclick={() => agir('reporter')}><Signe nom="pause" />Reporter</button>
      <button type="button" class="touche" onclick={() => agir('prevenir')}><Signe nom="bulle" />Prévenir {dans(nom)}</button>
    </div>
    <div class="liens"><button type="button" class="lien" onclick={() => (forme = choisie ?? null)}>Modifier la promesse choisie</button></div>
  {:else if liste.length}
    <p class="discret vide-ligne">Tout est tenu.</p>
  {/if}

  {#if faites.length}
    <h2>Tenues</h2>
    {#each tout ? faites : faites.slice(0, 3) as p (p.id)}
      <button type="button" class="epaisse ligne-carte" onclick={() => (forme = p)}>
        <span class="pastille fort" aria-hidden="true"><Signe nom="oui" taille={20} /></span>
        <span class="corps"><strong>{p.texte}</strong><small>Tenue le {jourEnMots(p.tenue!, auj)}</small></span>
      </button>
    {/each}
    {#if faites.length > 3}<div class="liens"><button type="button" class="lien" onclick={() => (tout = !tout)}>{tout ? 'Voir moins' : `Voir les ${pluriel(faites.length, 'promesse')} tenues`}</button></div>{/if}
  {/if}
</Coque>

<FormPromesse promesse={forme} {nom} onfermer={() => (forme = null)} />
<FormReport promesse={report} onfermer={() => (report = null)} />
<FormPrevenir promesse={message} {nom} onfermer={() => (message = null)} />

<style>
  .choisie.epaisse { border-color: var(--encre); border-width: 2px; }
</style>
