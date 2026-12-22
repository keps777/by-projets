<script lang="ts">
  // Le portefeuille : toutes les fiches, les plus pressantes d'abord.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { normaliser } from '../../../data/catalogue-livres.ts';
  import { moisAn } from '../dates.ts';
  import { papiers } from '../depot.ts';
  import { etatDe } from '../logique.ts';
  import { typeDe } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const liste = $derived(papiers());
  let q = $state('');
  const visibles = $derived(q.trim() ? liste.filter((p) => normaliser(`${p.nom} ${p.titulaire} ${typeDe(p).famille}`).includes(normaliser(q))) : liste);
  const NOTES = { sans: '', avenir: '', alancer: 'À lancer', expire: 'Expiré' } as const;
</script>

<Coque titre={liste.length ? `${liste.length} ${liste.length > 1 ? 'papiers' : 'papier'}` : 'Aucun papier'} surtitre="Mes papiers" retour="/papiers"
  action={{ label: 'Ajouter un papier', onclick: () => routeur.aller('/papiers/ajouter') }} onglets={onglets('tous')}>
  {#if liste.length > 8}<input class="champ cherche" type="search" bind:value={q} placeholder="Chercher un papier" aria-label="Chercher un papier" />{/if}
  <div class="cartes">
    {#each visibles as p, i (p.id)}
      {@const etat = etatDe(p, auj)}
      <a class="carte" class:encre={i === 0} href="/papiers/papier/{p.id}">
        <span class="haut"><span class="nom">{p.nom}</span><span class="date">{p.echeance ? moisAn(p.echeance) : 'à vie'}</span></span>
        <span class="sous"><span>{[typeDe(p).famille, p.titulaire].filter(Boolean).join(' · ')}</span><strong>{NOTES[etat]}</strong></span>
      </a>
    {/each}
  </div>
  {#if !liste.length}<p class="discret">Ajoute ton premier document : son échéance apparaîtra ici.</p>
  {:else if !visibles.length}<p class="discret">Aucun papier ne correspond.</p>{/if}
</Coque>

<style>
  .cherche { margin-bottom: 14px; }
  .cartes { display: flex; flex-direction: column; gap: 10px; }
  .haut, .sous { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .haut .nom { font-size: 22px; }
  .date { flex: none; font-size: 14px; }
  .sous { margin-top: 10px; font-size: 13px; }
</style>
