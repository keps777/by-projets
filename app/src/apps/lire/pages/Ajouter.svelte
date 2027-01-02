<script lang="ts">
  // Ajouter le livre que je lis (il entre au point CL).
  import Coque from '../../commun/Coque.svelte';
  import { magasin } from '../../../data/magasin.svelte.ts';
  import { catalogueDeLivres, normaliser, proposerLivres, type LivreCatalogue } from '../../../data/catalogue-livres.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { commencerNouveau, lecture } from '../depot.ts';
  import { choisirLivre } from '../choix.ts';

  const l = $derived(lecture());
  const catalogue = $derived(catalogueDeLivres(magasin.lignes.points_rapport));
  let titre = $state(''), auteur = $state(''), total = $state(''), depart = $state('');
  let choisiDansListe = $state(false);
  const connus = $derived([...l.livres, ...l.souhaits]);
  const propositions = $derived(!choisiDansListe && titre.trim().length > 1 ? proposerLivres(titre, catalogue, [], 4) : []);
  const doublon = $derived(titre.trim() ? connus.find((b) => normaliser(b.titre) === normaliser(titre)) : undefined);
  const nTotal = $derived(parseInt(total, 10) > 0 ? parseInt(total, 10) : null);

  function proposer(p: LivreCatalogue) { titre = p.titre; auteur = p.auteur; if (p.total) total = String(p.total); choisiDansListe = true; }

  function ajouter() {
    if (!titre.trim() || doublon) return;
    const id = commencerNouveau({ titre, auteur, total: nTotal, depart: Math.min(parseInt(depart, 10) || 0, nTotal ?? Infinity) });
    if (!id) { dire('Le point CL manque dans les réglages'); return; }
    choisirLivre(id);
    dire('Livre ajouté');
    routeur.aller('/lire', true);
  }
</script>

<Coque titre="Ajoute." surtitre="Un livre" retour="/lire" ruban={false} action={{ label: 'Ajouter', onclick: ajouter, desactive: !titre.trim() || !!doublon }}>
  <div class="champs">
    <label>Titre
      <input class="champ" bind:value={titre} oninput={() => (choisiDansListe = false)} autocomplete="off" placeholder="Titre du livre" />
    </label>
    {#if propositions.length}
      <div class="filets propositions" role="group" aria-label="Livres proposés">
        {#each propositions as p (p.titre)}
          <button type="button" class="rang" onclick={() => proposer(p)}><span>{p.titre} <span class="discret">{p.auteur}{p.total ? ` · ${p.total} p` : ''}</span></span></button>
        {/each}
      </div>
    {/if}
    {#if doublon}<p class="discret">Tu l’as déjà.</p>{/if}
    <label>Auteur
      <input class="champ" bind:value={auteur} autocomplete="off" placeholder="Nom ou initiales" />
    </label>
    <div class="deux">
      <label>Pages au total
        <input class="champ" bind:value={total} inputmode="numeric" />
      </label>
      <label>Déjà lues
        <input class="champ" bind:value={depart} inputmode="numeric" placeholder="0" />
      </label>
    </div>
  </div>
</Coque>

<style>
  .propositions { margin-top: -8px; }
  .propositions .rang { min-height: 44px; font-size: 15px; }
</style>
