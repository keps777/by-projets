<script lang="ts">
  // Un livre : ma page, son total, son titre ; l'arrêter ou le finir.
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { corrigerPage, mettreDeCote, modifierLivre, reprendreLivre, type LivreVu } from '../depot.ts';

  let { livre, onfermer }: { livre: LivreVu; onfermer: () => void } = $props();
  // svelte-ignore state_referenced_locally
  let cTitre = $state(livre.titre), cAuteur = $state(livre.auteur), cPage = $state(String(livre.page)), cTotal = $state(livre.total ? String(livre.total) : ''), cAuj = $state(true);
  const ecart = $derived((parseInt(cPage, 10) || 0) - livre.page);

  function enregistrer() {
    if (!cTitre.trim()) return;
    const total = parseInt(cTotal, 10) > 0 ? parseInt(cTotal, 10) : null;
    const base = { ...livre, titre: cTitre.trim(), total };
    const page = parseInt(cPage, 10);
    modifierLivre(livre.id, { titre: cTitre.trim(), auteur: cAuteur.trim(), total });
    if (page >= 0 && page !== base.page) corrigerPage(base, page, aujourdhui(), cAuj);
    onfermer();
    dire('Enregistré');
  }
  function finir() {
    corrigerPage(livre, livre.total!, aujourdhui(), true);
    onfermer();
    dire('Livre terminé');
  }
</script>

<Volet ouvert {onfermer} label={livre.titre}>
  <div class="champs">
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
    <label>Titre <input class="champ" bind:value={cTitre} /></label>
    <label>Auteur <input class="champ" bind:value={cAuteur} /></label>
    <button type="button" class="l-valider" onclick={enregistrer}>Enregistrer</button>
    {#if livre.statut === 'encours' && livre.total}<button type="button" class="lien" onclick={finir}>J’ai fini ce livre</button>{/if}
    {#if livre.statut === 'encours'}<button type="button" class="lien gris" onclick={() => { mettreDeCote(livre.id); onfermer(); }}>Mettre de côté</button>
    {:else if livre.statut === 'cote'}<button type="button" class="lien" onclick={() => { reprendreLivre(livre.id); onfermer(); }}>Reprendre ce livre</button>{/if}
  </div>
</Volet>
