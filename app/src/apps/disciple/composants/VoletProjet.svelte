<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import Oter from './Oter.svelte';
  import type { Projet } from '../modele.ts';
  import { garderProjet, nouveau, oterProjet } from '../depot.svelte.ts';

  let { ouvert, projet = null, auj, onfermer }: { ouvert: boolean; projet?: Projet | null; auj: string; onfermer: () => void } = $props();

  let nom = $state(''), debut = $state(''), fin = $state(''), total = $state<number | null>(null), faites = $state<number | null>(null), detail = $state('');
  let etait = false;
  $effect(() => {
    if (ouvert && !etait) {
      nom = projet?.nom ?? ''; debut = projet?.debut ?? auj; fin = projet && projet.fin !== projet.debut ? projet.fin : '';
      total = projet?.total || null; faites = projet?.faites || null; detail = projet?.detail ?? '';
    }
    etait = ouvert;
  });

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (!nom.trim()) return;
    const d = debut || auj, n = Math.max(0, Math.round(Number(total) || 0));
    garderProjet({ id: projet?.id ?? nouveau(), nom: nom.trim(), debut: d, fin: fin && fin > d ? fin : d, total: n, faites: Math.min(n, Math.max(0, Math.round(Number(faites) || 0))), detail: detail.trim() });
    onfermer();
  }
</script>

<Volet {ouvert} {onfermer} label={projet ? 'Modifier le projet' : 'Nouveau projet'}>
  <form class="forme" onsubmit={garder}>
    <h2>{projet ? 'Le projet' : 'Nouveau projet'}</h2>
    <label>Nom<input class="champ" bind:value={nom} autocomplete="off" /></label>
    <div class="deux">
      <label>Début<input type="date" class="champ" bind:value={debut} /></label>
      <label>Fin (vide : un jour)<input type="date" class="champ" bind:value={fin} /></label>
    </div>
    <div class="deux">
      <label>Séances prévues<input type="number" min="0" inputmode="numeric" class="champ" bind:value={total} /></label>
      <label>Séances faites<input type="number" min="0" inputmode="numeric" class="champ" bind:value={faites} /></label>
    </div>
    <label>Précision<input class="champ" bind:value={detail} autocomplete="off" /></label>
    <button type="submit" class="valider" disabled={!nom.trim()}>{projet ? 'Enregistrer' : 'Créer'}</button>
    {#if projet}<Oter label="Supprimer le projet" onoter={() => { oterProjet(projet!.id); onfermer(); }} />{/if}
  </form>
</Volet>
