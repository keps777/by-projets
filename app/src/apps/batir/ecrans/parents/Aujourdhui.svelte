<script lang="ts">
  // « Mes parents et Moi », d'un coup d'œil : les jours sans nouvelles, la prière du jour, la prochaine date.
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import FormDate from '../../composants/FormDate.svelte';
  import Message, { type Brouillon } from '../../composants/Message.svelte';
  import SurAccueil from '../../composants/SurAccueil.svelte';
  import { surtitreDe } from '../../liens.ts';
  import { badge, dansCombien, echeances, jourEnMots } from '../../logique.ts';
  import { base, dates, TITRE_PARENTS } from '../../magasin.ts';
  import type { Date_, Qui } from '../../modele.ts';
  import { onglets } from '../../onglets.ts';
  import { ideesDeDates, MESSAGE_NOUVELLES, nomParent, suivis } from '../../parents.ts';
  import { basculerEchangeAvec, echangesAvec, familleDesParents } from '../../parents-depot.ts';
  import FormFamille from './FormFamille.svelte';
  import Parent from './Parent.svelte';
  import Prie from './Prie.svelte';
  import { saisirNumero } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const famille = $derived(familleDesParents());
  const les = $derived(suivis(famille));
  const prochaine = $derived(echeances(dates(), auj).find((e) => !e.passee));
  let saisie = $state<Saisir | null>(null), brouillon = $state<Brouillon | null>(null), date = $state<Date_ | 'nouveau' | null>(null);
  let choisir = $state(false), epingler = $state(new URLSearchParams(location.search).has('accueil'));

  function ecrire(q: Qui) {
    const noter = () => { if (!echangesAvec(q).includes(auj)) basculerEchangeAvec(q); };
    brouillon = { titre: `Écrire · ${nomParent(famille, q)}`, texte: MESSAGE_NOUVELLES, autres: [{ nom: 'Noter qu’on s’est parlé', faire: noter }] };
  }
</script>

<Coque relief surtitre={surtitreDe('parents')} titre={TITRE_PARENTS} retour="/batir" onglets={onglets('')}>
  {#if les.length}
    <div class="parents" class:deux={les.length === 2}>
      {#each les as q (q)}<Parent {famille} qui={q} onecrire={() => ecrire(q)} onnumero={() => (saisie = saisirNumero(famille, q))} />{/each}
    </div>
  {:else}
    <button type="button" class="epaisse ligne-carte" onclick={() => (choisir = true)}>
      <span class="pastille" aria-hidden="true">+</span>
      <span class="corps"><strong>Mon père, ma mère</strong><small>Choisir qui je suis : l’un ou les deux</small></span>
    </button>
  {/if}

  {#if les.length}<Prie {famille} />{/if}

  {#if prochaine}
    {@const b = badge(prochaine.le, auj)}
    <button type="button" class="epaisse ligne-carte" onclick={() => (date = prochaine.date)}>
      <span class="jour ici"><b>{b.haut}</b><span>{b.bas}</span></span>
      <span class="corps"><strong>{prochaine.date.titre}</strong><small>{dansCombien(prochaine.le, auj) || jourEnMots(prochaine.le, auj)}{prochaine.date.geste ? ` · ${prochaine.date.geste}` : ''}</small></span>
    </button>
  {:else}
    <button type="button" class="epaisse ligne-carte" onclick={() => (date = 'nouveau')}>
      <span class="pastille" aria-hidden="true">+</span>
      <span class="corps"><strong>Une date à retenir</strong><small>Un anniversaire, un jour important</small></span>
    </button>
  {/if}

  <div class="clavier" style="--col: 2">
    <a class="touche" href={`${base()}/honorer`}>Les servir</a>
    <a class="touche" href="/donner">Donner</a>
  </div>

  <div class="liens">
    <button type="button" class="lien gris" onclick={() => (choisir = true)}>Mon père, ma mère : prénoms et numéros</button>
    <button type="button" class="lien" onclick={() => (epingler = true)}>Mettre « {TITRE_PARENTS} » sur l’écran d’accueil</button>
  </div>
</Coque>

<FormFamille ouvert={choisir} onfermer={() => (choisir = false)} />
<SurAccueil ouvert={epingler} onfermer={() => (epingler = false)} />
<FormDate {date} idees={ideesDeDates(famille)} onfermer={() => (date = null)} />
<Feuillet {saisie} onfermer={() => (saisie = null)} />
<Message {brouillon} onfermer={() => (brouillon = null)} />

<style>
  .parents { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin-bottom: 6px; }
  .parents.deux { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .clavier .touche { min-height: 58px; font-size: 14px; }
</style>
