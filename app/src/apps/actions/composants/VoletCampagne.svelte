<script lang="ts">
  import { routeur } from '../../../routeur.svelte.ts';
  import Volet from '../../../ui/Volet.svelte';
  import type { Campagne } from '../modele.ts';
  import { enregistrerCampagne, supprimerCampagne } from '../depot.ts';

  let { ouvert, onfermer, c = null }: { ouvert: boolean; onfermer: () => void; c?: Campagne | null } = $props();
  let nom = $state(''), debut = $state(''), fin = $state('');
  let confirme = $state(false);

  let etait = false;
  $effect.pre(() => {
    if (ouvert && !etait) { nom = c?.nom ?? ''; debut = c?.debut ?? ''; fin = c?.fin ?? ''; confirme = false; }
    etait = ouvert;
  });
  const invalide = $derived(!nom.trim() || (!!debut && !!fin && fin < debut));

  function enregistrer() {
    if (invalide) return;
    const id = enregistrerCampagne({ id: c?.id, nom, debut: debut || null, fin: fin || null });
    onfermer();
    if (!c) routeur.aller(`/actions/campagne/${id}`);
  }
  function supprimer() {
    if (!c) return;
    if (!confirme) { confirme = true; return; }
    const id = c.id;
    onfermer();
    routeur.aller('/actions/projets', true);
    supprimerCampagne(id);
  }
</script>

<Volet {ouvert} {onfermer} label={c ? 'Corriger la campagne' : 'Nouvelle campagne'}>
  <form class="formulaire" onsubmit={(e) => { e.preventDefault(); enregistrer(); }}>
    <h2>{c ? 'La campagne' : 'Nouvelle campagne'}</h2>
    <label class="rubrique" for="actions-campagne-nom">Nom</label>
    <input id="actions-campagne-nom" class="champ" bind:value={nom} autocomplete="off" maxlength="50" />
    <div class="deux-champs">
      <label><span class="rubrique">Du (facultatif)</span><input class="champ" type="date" bind:value={debut} /></label>
      <label><span class="rubrique">Au (facultatif)</span><input class="champ" type="date" bind:value={fin} min={debut || undefined} /></label>
    </div>
    {#if debut && fin && fin < debut}<p class="discret">La fin est avant le début.</p>{/if}
    <button type="submit" class="noir" disabled={invalide}>{c ? 'Enregistrer' : 'Créer la campagne'}</button>
    {#if c}<button type="button" class="lien gris" onclick={supprimer}>{confirme ? 'Oui, supprimer (les actions restent)' : 'Supprimer la campagne'}</button>{/if}
  </form>
</Volet>
