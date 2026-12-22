<script lang="ts">
  // Nouvelle action, ou correction d'une action (spec §33).
  import { ajouterJours } from '@core/dates.ts';
  import type { Jour } from '@core/types.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Volet from '../../../ui/Volet.svelte';
  import Dessin from './Dessin.svelte';
  import { enHeure, enMinutes, jourCourt, majuscule, samediProchain } from '../logique.ts';
  import { CLES_GENRES, GENRES, type Action, type Genre } from '../modele.ts';
  import { campagnes, corrigerAction, creerAction, supprimerAction } from '../depot.ts';

  let { ouvert, onfermer, a = null, jourInitial = null, campagneInitiale = null }:
    { ouvert: boolean; onfermer: () => void; a?: Action | null; jourInitial?: Jour | null; campagneInitiale?: string | null } = $props();

  let genre = $state<Genre>('sortie');
  let nom = $state(''), lieu = $state(''), rdv = $state(''), objectif = $state(''), campagne = $state('');
  let jour = $state<Jour>(aujourdhui()), autre = $state(false), debut = $state('17:00'), fin = $state('19:00');
  let confirme = $state(false);

  const demain = $derived(ajouterJours(aujourdhui(), 1));
  const samedi = $derived(samediProchain(demain));

  // À chaque ouverture, le volet reprend l'action à corriger ou repart à blanc.
  let etait = false;
  $effect.pre(() => {
    if (ouvert && !etait) {
      genre = a?.genre ?? 'sortie';
      nom = a?.nom ?? ''; lieu = a?.lieu ?? ''; rdv = a?.rdv ?? ''; objectif = a?.objectif ?? '';
      campagne = a?.campagne ?? campagneInitiale ?? '';
      jour = a?.jour ?? jourInitial ?? demain;
      autre = jour !== demain && jour !== samedi;
      debut = enHeure(a?.debut ?? 17 * 60); fin = enHeure(a?.fin ?? 19 * 60);
      confirme = false;
    }
    etait = ouvert;
  });

  function valider() {
    if (!jour) return;
    const d = enMinutes(debut, 17 * 60);
    const s = { genre, nom, jour, debut: d, fin: enMinutes(fin, d), lieu, rdv, objectif, campagne: campagne || null };
    if (a) { corrigerAction(a.id, s); onfermer(); return; }
    const id = creerAction(s);
    onfermer();
    dire('Action créée');
    routeur.aller(`/actions/action/${id}`);
  }

  function supprimer() {
    if (!a) return;
    if (!confirme) { confirme = true; return; }
    const id = a.id;
    onfermer();
    routeur.aller('/actions', true);
    supprimerAction(id);
    dire('Action supprimée');
  }
</script>

<Volet {ouvert} {onfermer} label={a ? 'Corriger l’action' : 'Nouvelle action'}>
  <form class="formulaire" onsubmit={(e) => { e.preventDefault(); valider(); }}>
    <h2>{a ? 'Corriger' : 'Nouvelle action'}</h2>
    <div class="genres">
      {#each CLES_GENRES as g (g)}
        <button type="button" aria-pressed={genre === g} onclick={() => (genre = g)}><Dessin nom={GENRES[g].icone} taille={28} /><span>{GENRES[g].nom}</span></button>
      {/each}
    </div>
    <label class="rubrique" for="actions-nom">Nom</label>
    <input id="actions-nom" class="champ" bind:value={nom} placeholder={GENRES[genre].nom} autocomplete="off" maxlength="60" />
    <p class="rubrique">Quand</p>
    <div class="quand">
      <button type="button" class="puce" aria-pressed={!autre && jour === demain} onclick={() => { jour = demain; autre = false; }}>Demain</button>
      <button type="button" class="puce" aria-pressed={!autre && jour === samedi} onclick={() => { jour = samedi; autre = false; }}>{majuscule(jourCourt(samedi))}</button>
      <button type="button" class="puce" aria-pressed={autre} onclick={() => (autre = true)}>Autre date</button>
    </div>
    {#if autre}<input class="champ" type="date" aria-label="Date" bind:value={jour} />{/if}
    <div class="deux-champs">
      <label><span class="rubrique">Début</span><input class="champ" type="time" bind:value={debut} /></label>
      <label><span class="rubrique">Fin</span><input class="champ" type="time" bind:value={fin} /></label>
    </div>
    <label class="rubrique" for="actions-lieu">Où</label>
    <input id="actions-lieu" class="champ" bind:value={lieu} placeholder={GENRES[genre].lieu} autocomplete="off" maxlength="80" />
    <div class="permission">
      <Dessin nom="medaille" />
      <div><b>{GENRES[genre].permission[0]}</b><span class="petit">{GENRES[genre].permission[1]} · ajouté à ta liste</span></div>
    </div>
    <label class="rubrique" for="actions-rdv">Rendez-vous (facultatif)</label>
    <input id="actions-rdv" class="champ" bind:value={rdv} placeholder="Où et à quelle heure se retrouver" autocomplete="off" maxlength="60" />
    <label class="rubrique" for="actions-objectif">Objectif (facultatif)</label>
    <input id="actions-objectif" class="champ" bind:value={objectif} placeholder="Ce que vous voulez faire" autocomplete="off" maxlength="60" />
    {#if campagnes().length}
      <label class="rubrique" for="actions-campagne">Campagne</label>
      <select id="actions-campagne" class="champ" bind:value={campagne}>
        <option value="">Aucune</option>
        {#each campagnes() as c (c.id)}<option value={c.id}>{c.nom}</option>{/each}
      </select>
    {/if}
    <button type="submit" class="noir" disabled={!jour}>{a ? 'Enregistrer' : 'Créer l’action'}</button>
    {#if a}<button type="button" class="lien gris" onclick={supprimer}>{confirme ? 'Oui, supprimer cette action' : 'Supprimer l’action'}</button>{/if}
  </form>
</Volet>

<style>
  .genres { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .genres button { height: 92px; border: 1px solid var(--trait); border-radius: 16px; background: none; color: var(--encre); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; font-size: 14px; font-weight: 600; }
  .genres button[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .quand { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .quand .puce { min-height: 48px; border-radius: 14px; padding: 0 6px; font-weight: 600; }
  .permission { display: flex; align-items: center; gap: 14px; border: 1px dashed var(--gris); border-radius: 14px; padding: 12px 16px; }
  .permission b { display: block; font-size: 15px; }
</style>
