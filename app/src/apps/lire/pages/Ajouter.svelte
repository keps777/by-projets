<script lang="ts">
  // Ajouter un livre : en le commençant (il entre au point CL), pour plus tard, ou déjà lu.
  import Coque from '../../commun/Coque.svelte';
  import { magasin } from '../../../data/magasin.svelte.ts';
  import { catalogueDeLivres, normaliser, proposerLivres, type LivreCatalogue } from '../../../data/catalogue-livres.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ajouterSouhait, commencerNouveau, lecture } from '../depot.ts';
  import { choisirLivre } from '../choix.ts';

  const l = $derived(lecture());
  const catalogue = $derived(catalogueDeLivres(magasin.lignes.points_rapport));
  let titre = $state(''), auteur = $state(''), total = $state(''), depart = $state(''), pourquoi = $state(''), fini = $state('');
  let ou = $state<'maintenant' | 'plus-tard' | 'lu'>((routeur.params.get('ou') as 'plus-tard') === 'plus-tard' ? 'plus-tard' : 'maintenant');
  let choisiDansListe = $state(false);
  const connus = $derived([...l.livres, ...l.souhaits]);
  const propositions = $derived(!choisiDansListe && titre.trim().length > 1 ? proposerLivres(titre, catalogue, [], 4) : []);
  const doublon = $derived(titre.trim() ? connus.find((b) => normaliser(b.titre) === normaliser(titre)) : undefined);
  const nTotal = $derived(parseInt(total, 10) > 0 ? parseInt(total, 10) : null);
  const manque = $derived(ou === 'lu' && !nTotal);

  function proposer(p: LivreCatalogue) { titre = p.titre; auteur = p.auteur; if (p.total) total = String(p.total); choisiDansListe = true; }

  function ajouter() {
    if (!titre.trim() || manque || doublon) return;
    if (ou === 'plus-tard') {
      ajouterSouhait({ titre, auteur, total: nTotal, pourquoi }, aujourdhui());
      dire('Ajouté aux livres à lire');
      routeur.aller('/lire/livres?v=lire', true);
      return;
    }
    const d = ou === 'lu' ? nTotal! : Math.min(parseInt(depart, 10) || 0, nTotal ?? Infinity);
    const id = commencerNouveau({ titre, auteur, total: nTotal, depart: d, pourquoi, fin: ou === 'lu' && fini ? fini : null });
    if (!id) { dire('Le point CL manque dans les réglages'); return; }
    if (ou === 'maintenant') { choisirLivre(id); dire('Ajouté au point CL'); routeur.aller('/lire', true); }
    else { dire('Ajouté aux livres finis'); routeur.aller(`/lire/livre/${id}`, true); }
  }
</script>

<Coque titre="Ajoute." surtitre="Un livre" retour="/lire/livres" ruban={false} action={{ label: ou === 'maintenant' ? 'Ajouter et le lire' : 'Ajouter', onclick: ajouter, desactive: !titre.trim() || manque || !!doublon }}>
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
    {#if doublon}<p class="discret">Tu l’as déjà. <a class="lien" href="/lire/livre/{doublon.id}">Ouvrir sa fiche</a></p>{/if}
    <label>Auteur
      <input class="champ" bind:value={auteur} autocomplete="off" placeholder="Nom ou initiales" />
    </label>
    <div class="l-pilules" role="group" aria-label="Où le ranger">
      <button type="button" class="l-pilule" aria-pressed={ou === 'maintenant'} onclick={() => (ou = 'maintenant')}>Je le lis</button>
      <button type="button" class="l-pilule" aria-pressed={ou === 'plus-tard'} onclick={() => (ou = 'plus-tard')}>À lire plus tard</button>
      <button type="button" class="l-pilule" aria-pressed={ou === 'lu'} onclick={() => (ou = 'lu')}>Déjà lu</button>
    </div>
    <div class="deux">
      <label>Pages au total
        <input class="champ" bind:value={total} inputmode="numeric" />
      </label>
      {#if ou === 'maintenant'}
        <label>Déjà lues
          <input class="champ" bind:value={depart} inputmode="numeric" placeholder="0" />
        </label>
      {:else if ou === 'lu'}
        <label>Fini le
          <input class="champ" type="date" bind:value={fini} max={aujourdhui()} />
        </label>
      {/if}
    </div>
    <label>Pourquoi je le lis
      <textarea class="champ" rows="2" bind:value={pourquoi} placeholder="Facultatif"></textarea>
    </label>
  </div>
</Coque>

<style>
  .propositions { margin-top: -8px; }
  .propositions .rang { min-height: 44px; font-size: 15px; }
</style>
