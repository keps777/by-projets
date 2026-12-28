<script lang="ts">
  // La carte du défi : une barre pour moi, une pour lui (c'est moi qui la note).
  import { lundiDe } from '@core/dates.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Message, { type Brouillon } from '../../composants/Message.svelte';
  import { avecMarque, messageCourage } from '../../codisciple.ts';
  import { defis } from '../../depot.ts';
  import { nomDe } from '../../logique.ts';
  import { prenom } from '../../magasin.ts';
  import { saisirDefi } from './saisies.ts';

  const nom = $derived(nomDe(prenom()));
  const defi = $derived(defis.un(lundiDe(aujourdhui())));
  let saisie = $state<Saisir | null>(null), brouillon = $state<Brouillon | null>(null);
  const changer = () => { saisie = saisirDefi(nom, defi); };
  const marque = (qui: 'moi' | 'lui') => { if (defi) defis.garder(avecMarque(defi, qui, aujourdhui())); };
</script>

<section class="epaisse inverse" aria-label="Défi de la semaine">
  <p class="rubrique">Défi de la semaine</p>
  {#if defi}
    <p class="bt-grand">{defi.texte}</p>
    {#each [{ qui: 'moi', dit: 'Moi', fait: defi.moi }, { qui: 'lui', dit: nom, fait: defi.lui }] as const as l (l.qui)}
      <button type="button" class="bt-part" aria-label={`${l.dit} : ${l.fait} sur ${defi.cible}. Toucher pour compter`} onclick={() => marque(l.qui)}>
        <span class="bt-nom">{l.dit}</span><span class="bt-jauge"><i style:width={`${(100 * Math.min(l.fait, defi.cible)) / defi.cible}%`}></i></span><span>{l.fait}/{defi.cible}</span>
      </button>
    {/each}
    <p class="bt-note">Touche une barre pour compter. La part de {nom}, c’est toi qui la notes.</p>
    <div class="bt-actes">
      <button type="button" class="bt-pil" onclick={() => (brouillon = { titre: 'L’encourager', texte: messageCourage(defi.texte) })}>L’encourager</button>
      <button type="button" class="bt-sous" onclick={changer}>Changer le défi</button>
    </div>
  {:else}
    <p class="bt-grand">Quel défi prenez-vous cette semaine ?</p>
    <div class="bt-actes"><button type="button" class="bt-pil" onclick={changer}>Choisir le défi</button></div>
  {/if}
</section>

<Feuillet {saisie} onfermer={() => (saisie = null)} />
<Message {brouillon} onfermer={() => (brouillon = null)} />

<style>
  .bt-part { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 32px; padding: 0; border: 0; background: none; color: inherit; font: 13px var(--sans); cursor: pointer; }
  .bt-part .bt-nom { flex: none; width: 64px; text-align: left; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .bt-jauge { flex: 1; height: 10px; overflow: hidden; border-radius: 5px; background: var(--papier); box-shadow: inset 0 0 0 1px var(--gris); }
  .bt-jauge i { display: block; height: 100%; background: var(--rouge); }
  .bt-note { margin: 4px 0 8px; font-size: 12px; opacity: 0.66; }
</style>
