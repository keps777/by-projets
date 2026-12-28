<script lang="ts">
  // Ajouter ou corriger un lien : son nom, son adresse ou son raccourci, son thème, sa place (spec §49).
  import { untrack } from 'svelte';
  import Volet from '../../ui/Volet.svelte';
  import Supprimer from '../../apps/portails/Supprimer.svelte';
  import { copierTexte } from '../rapports/partage.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import { adresseOuvrable, deLaSuite, lienRaccourci, nomRaccourci } from './adresses.ts';
  import { deplacerLien, enregistrerLien, masquerLien, supprimerLien } from './depot.ts';
  import type { Lien, Theme } from './logique.ts';

  let { lien = null, theme, themes, place = '', onfermer }: { lien?: Lien | null; theme: string; themes: Theme[]; place?: string; onfermer: () => void } = $props();
  const depart = untrack(() => lien);
  const dejaRaccourci = depart ? nomRaccourci(depart.url) : null;
  const suite = !!depart && deLaSuite(depart.url);

  let nom = $state(depart?.nom ?? '');
  let cible = $state(untrack(() => depart?.theme ?? theme));
  let genre = $state<'adresse' | 'raccourci'>(dejaRaccourci ? 'raccourci' : 'adresse');
  let adresse = $state(depart && !dejaRaccourci ? depart.url : '');
  // Tant qu'il n'est pas écrit à la main, le nom du raccourci suit celui de l'appli.
  let raccourci = $state<string | null>(dejaRaccourci);

  const champ = $derived(raccourci ?? (nom.trim() ? `Ouvrir ${nom.trim()}` : ''));
  const nomVoulu = $derived(champ.trim());
  const url = $derived(genre === 'raccourci' ? (nomVoulu ? lienRaccourci(nomVoulu) : '') : adresse);
  const valide = $derived(!!nom.trim() && adresseOuvrable(url) !== null);

  function enregistrer() {
    if (valide && enregistrerLien({ id: depart?.id, theme: cible, nom, url })) onfermer();
  }
  async function copier() {
    dire((await copierTexte(nomVoulu)) ? 'Nom copié.' : 'Copie impossible.');
  }
</script>

<Volet ouvert {onfermer} label={depart ? 'Corriger l’appli' : 'Ajouter une appli'}>
  <form onsubmit={(e) => { e.preventDefault(); enregistrer(); }}>
    <h2 class="titre">{depart ? 'Corriger l’appli' : 'Ajouter une appli'}</h2>
    <label><span class="etiquette">Son nom</span><input type="text" maxlength="30" bind:value={nom} /></label>
    {#if !suite}
      <div class="puces" role="group" aria-label="Comment l’ouvrir">
        <button type="button" aria-pressed={genre === 'adresse'} onclick={() => (genre = 'adresse')}>Par son adresse</button>
        <button type="button" aria-pressed={genre === 'raccourci'} onclick={() => (genre = 'raccourci')}>Par un raccourci iOS</button>
      </div>
      {#if genre === 'adresse'}
        <label><span class="etiquette">Son adresse</span><input type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="https://… ou monappli://" bind:value={adresse} /></label>
        {#if adresse.trim() && adresseOuvrable(adresse) === null}<p class="erreur" role="alert">Cette adresse n’est pas permise.</p>{/if}
      {:else}
        <label><span class="etiquette">Nom exact du raccourci</span><input type="text" maxlength="60" value={champ} oninput={(e) => (raccourci = e.currentTarget.value)} /></label>
        <p class="muted petit">Dans l’app Raccourcis : +, « Ouvrir l’app », choisis l’application, puis donne au raccourci exactement ce nom. <button type="button" class="action" onclick={() => void copier()} disabled={!nomVoulu}>Copier le nom</button></p>
      {/if}
    {/if}
    <div class="puces" role="group" aria-label="Thème">
      {#each themes as t (t.id)}<button type="button" aria-pressed={cible === t.id} onclick={() => (cible = t.id)}>{t.nom}</button>{/each}
    </div>
    <button type="submit" class="principal" disabled={!valide}>Enregistrer</button>
  </form>
  {#if depart}
    {#if place}<p class="muted petit">Place {place} dans son thème</p>{/if}
    <div class="deux">
      <button type="button" class="second" onclick={() => deplacerLien(depart.id, -1)}>← Avancer</button>
      <button type="button" class="second" onclick={() => deplacerLien(depart.id, 1)}>Reculer →</button>
    </div>
    <button type="button" class="second" onclick={() => { masquerLien(depart.id, !depart.masque); onfermer(); }}>{depart.masque ? 'Afficher de nouveau' : 'Masquer'}</button>
    <Supprimer quoi="cette appli" onsupprimer={() => { supprimerLien(depart.id); onfermer(); }} />
  {/if}
</Volet>
