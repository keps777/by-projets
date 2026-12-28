<script lang="ts">
  // Aujourd'hui : le pont, la pierre du jour, les dates à retenir.
  import { moisDe } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Pont from '../dessins/Pont.svelte';
  import FormPrenom from '../composants/FormPrenom.svelte';
  import FormDate from '../composants/FormDate.svelte';
  import FormGeste from '../composants/FormGeste.svelte';
  import PierresMois from '../composants/PierresMois.svelte';
  import SurAccueil from '../composants/SurAccueil.svelte';
  import { badge, dansCombien, echeances, moisAvant, nomDe, nomMois, pierresDuMois, pluriel, suggestion, jourEnMots } from '../logique.ts';
  import { base, dates, genre, gestes, pierres, poserGeste, prenom, retirerGeste } from '../magasin.ts';
  import type { Date_, Geste } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const lie = $derived(genre());
  const auj = $derived(aujourdhui());
  const nom = $derived(nomDe(prenom()));
  const toutes = $derived(pierres());
  const duMois = $derived(pierresDuMois(toutes, moisDe(auj)));
  const avant = $derived(pierresDuMois(toutes, moisAvant(moisDe(auj))).length);
  const pose = $derived(gestes().filter((g) => g.jour === auj).at(-1));
  let saut = $state(0);
  const idee = $derived(suggestion(auj, saut, nom));
  const prochaines = $derived(echeances(dates(), auj));

  let nommer = $state(false), liste = $state(false);
  let epingler = $state(!genre() && new URLSearchParams(location.search).has('accueil'));
  let date = $state<Date_ | 'nouveau' | null>(null);
  let geste = $state<Geste | 'nouveau' | null>(null);

  const action = $derived(pose
    ? { label: 'Poser une autre pierre', onclick: () => (geste = 'nouveau') }
    : { label: 'C’est fait', onclick: () => { poserGeste(idee); } });
</script>

<!-- Avec un lien précisé, cet écran devient « Notre pont » : le nom et l'icône se règlent sur son Aujourd'hui. -->
<Coque relief surtitre={lie ? `${nom} et Moi` : 'Bâtir'} titre={lie ? 'Notre pont' : `${nom} et Moi`} retour={lie ? base() : '/batir'} {action} onglets={onglets(lie ? 'pont' : '')}>
  {#if !lie}
    <button type="button" class="lien gris sous-titre" onclick={() => (nommer = true)}>{prenom() ? 'Modifier son prénom' : 'Donner son prénom'}</button>
    <button type="button" class="lien sous-titre" onclick={() => (epingler = true)}>Mettre « {prenom() || 'X'} et Moi » sur l’écran d’accueil</button>
  {/if}

  <button type="button" class="pont" aria-label={`Le pont : ${pluriel(duMois.length, 'pierre')} ce mois. Voir les pierres du mois`} onclick={() => (liste = true)}>
    <Pont faits={duMois.length} {nom} />
  </button>
  {#if !duMois.length}<p class="discret vide-ligne centre">La première pierre du mois attend.</p>
  {:else if duMois.length >= 13}<p class="discret vide-ligne centre">Le pont du mois est terminé. Continue de traverser.</p>{/if}
  {#if avant}<p class="discret vide-ligne centre">{nomMois(moisAvant(moisDe(auj)))[0].toUpperCase() + nomMois(moisAvant(moisDe(auj))).slice(1)} : {pluriel(avant, 'pierre')}</p>{/if}

  <section class="epaisse inverse" aria-label="La pierre d’aujourd’hui">
    <p class="rubrique">{pose ? 'Pierre posée' : 'La pierre d’aujourd’hui'}</p>
    <p class="idee">{pose ? pose.texte : idee}</p>
    {#if pose}<button type="button" class="dedans" onclick={() => retirerGeste(pose.id)}>Annuler</button>
    {:else}
      <button type="button" class="dedans" onclick={() => saut++}>Une autre idée</button>
      <button type="button" class="dedans" onclick={() => (geste = 'nouveau')}>J’ai fait autre chose</button>
    {/if}
  </section>

  <h2>Dates à retenir</h2>
  {#each prochaines as e (e.date.id)}
    {@const b = badge(e.le, auj)}
    <button type="button" class="epaisse ligne-carte" class:passee={e.passee} onclick={() => (date = e.date)}>
      <span class="jour" class:ici={!e.passee && ['Aujourd’hui', 'Demain'].includes(dansCombien(e.le, auj))}><b>{b.haut}</b><span>{b.bas}</span></span>
      <span class="corps"><strong>{e.date.titre}</strong><small>{e.passee ? `Passée · ${jourEnMots(e.le, auj)}` : e.date.geste || jourEnMots(e.le, auj)}</small></span>
      {#if !e.passee}<span class="droite">{dansCombien(e.le, auj)}</span>{/if}
    </button>
  {:else}
    <p class="discret vide-ligne">Anniversaire, examen, rendez-vous important : note le jour pour ne pas le manquer.</p>
  {/each}
  <div class="liens"><button type="button" class="lien" onclick={() => (date = 'nouveau')}>Ajouter une date</button></div>

  <figure>
    <blockquote>« La charité est patiente, elle est pleine de bonté »</blockquote>
    <figcaption>1 Corinthiens 13:4</figcaption>
  </figure>
</Coque>

<SurAccueil ouvert={epingler} onfermer={() => (epingler = false)} />
<FormPrenom ouvert={nommer} onfermer={() => (nommer = false)} />
<FormDate {date} onfermer={() => (date = null)} />
<FormGeste {geste} onfermer={() => (geste = null)} />
<PierresMois ouvert={liste} liste={duMois} mois={moisDe(auj)} {auj} onfermer={() => (liste = false)} ongeste={(g) => (geste = g)} />

<style>
  .sous-titre { display: block; font-size: 14px; }
  .pont { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; }
  .centre { text-align: center; margin-top: -10px; }
  .idee { margin: 8px 0 4px; font-family: var(--serif); font-size: 23px; line-height: 1.3; overflow-wrap: anywhere; }
  .rubrique { margin: 0; }
  .dedans { min-height: 44px; margin-right: 18px; padding: 0; border: 0; background: none; color: inherit; font-size: 14px; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; opacity: 0.75; }
</style>
