<script lang="ts">
  // Corriger la page, le titre, l'auteur et le total d'un livre.
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { corrigerPage, modifierLivre, type LivreVu } from '../depot.ts';

  let { livre, ouvert, onfermer }: { livre: LivreVu; ouvert: boolean; onfermer: () => void } = $props();
  let cTitre = $state(''), cAuteur = $state(''), cPage = $state(''), cTotal = $state(''), cAuj = $state(true);
  let avant = false;
  // Les champs repartent du livre à chaque ouverture (et seulement là).
  $effect.pre(() => {
    if (ouvert && !avant) { cTitre = livre.titre; cAuteur = livre.auteur; cPage = String(livre.page); cTotal = livre.total ? String(livre.total) : ''; cAuj = true; }
    avant = ouvert;
  });
  const ecart = $derived((parseInt(cPage, 10) || 0) - livre.page);
  function corriger() {
    if (!cTitre.trim()) return;
    const total = parseInt(cTotal, 10) > 0 ? parseInt(cTotal, 10) : null;
    const base = { ...livre, titre: cTitre.trim(), total };
    const page = parseInt(cPage, 10);
    modifierLivre(livre.id, { titre: cTitre.trim(), auteur: cAuteur.trim(), total });
    if (page >= 0 && page !== base.page) corrigerPage(base, page, aujourdhui(), cAuj);
    onfermer();
    dire('Corrigé');
  }
</script>

<Volet {ouvert} {onfermer} label="Corriger le livre">
  <h2>Corriger</h2>
  <div class="champs">
    <label>Titre <input class="champ" bind:value={cTitre} /></label>
    <label>Auteur <input class="champ" bind:value={cAuteur} /></label>
    <div class="deux">
      <label>Ma page <input class="champ" bind:value={cPage} inputmode="numeric" /></label>
      <label>Pages au total <input class="champ" bind:value={cTotal} inputmode="numeric" /></label>
    </div>
    {#if ecart > 0}
      <div class="l-pilules" role="group" aria-label="Quand les pages ont été lues">
        <button type="button" class="l-pilule" aria-pressed={cAuj} onclick={() => (cAuj = true)}>+{ecart} lues aujourd’hui</button>
        <button type="button" class="l-pilule" aria-pressed={!cAuj} onclick={() => (cAuj = false)}>Lues avant</button>
      </div>
    {:else if ecart < 0}
      <p class="discret">{-ecart} pages seront retirées de tes dernières lectures.</p>
    {/if}
  </div>
  <button type="button" class="l-valider" onclick={corriger}>Enregistrer</button>
</Volet>
