<script lang="ts">
  // Ce que les cinq portails partagent : la feuille de style et les sous-pages « ajouter » et « lien/<id> ».
  import type { Snippet } from 'svelte';
  import Coque from '../commun/Coque.svelte';
  import Ajouter from './Ajouter.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { lien } from './depot.ts';
  import { PORTAILS, type Portail } from './liens.ts';
  import './portails.css';

  let { portail, children }: { portail: Portail; children: Snippet } = $props();
  const nom = $derived(PORTAILS.find((p) => p.id === portail)!.nom);
  const [vue, id] = $derived(routeur.chemin.replace(new RegExp(`^/${portail}/?`), '').split('/'));
</script>

<div class="portails {portail} signet">
  {#if vue === 'ajouter'}
    <Ajouter {portail} />
  {:else if vue === 'lien' && id}
    {#if lien(id)}
      {#key id}<Ajouter {portail} {id} />{/key}
    {:else}
      <Coque relief titre="Appli introuvable" surtitre={nom} retour="/{portail}"><p class="vide">Elle a peut-être été supprimée.</p></Coque>
    {/if}
  {:else}
    {@render children()}
  {/if}
</div>
