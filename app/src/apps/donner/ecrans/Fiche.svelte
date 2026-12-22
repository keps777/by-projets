<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import CarteGeste from '../composants/CarteGeste.svelte';
  import Fil from '../composants/Fil.svelte';
  import Laurier from '../composants/Laurier.svelte';
  import Oeil from '../composants/Oeil.svelte';
  import { dateLongue } from '../dates.ts';
  import { entrees, gestes, personne } from '../depot.ts';
  import { filDe } from '../logique.ts';
  import { initiale } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  let voir = $state(false);
  const auj = $derived(aujourdhui());
  const qui = $derived(personne(id));
  const siens = $derived(gestes().filter((g) => g.pour === id).sort((a, b) => b.jour.localeCompare(a.jour)));
  const fil = $derived(filDe(siens, id));
  const entendu = $derived(entrees().find((e) => e.pour === id && e.genre === 'besoin'));
  const action = $derived(qui ? { label: 'Préparer quelque chose', onclick: () => routeur.aller(`/donner/noter?prevu=1&pour=${id}`) } : null);
</script>

<div class="dn-sans-titre">
  <Coque titre={qui?.prenom ?? 'Introuvable'} retour="/donner" onglets={onglets('auj')} {action}>
    {#if !qui}
      <p class="dn-vide">Cette personne n’est plus là.</p>
    {:else}
      <Laurier lettre={initiale(qui.prenom)} />
      <div class="nom">
        <h1 class="dn-grand">{qui.prenom}</h1>
        {#if qui.lien}<p class="discret">{qui.lien}</p>{/if}
        <div class="dn-liens">
          <a class="lien gris" href={`/donner/personne/${id}/modifier`}>Modifier</a>
          <a class="lien gris" href={`/donner/ecrire?pour=${id}`}>Écrire dans le cahier</a>
        </div>
      </div>
      {#if entendu}
        <a class="dn-carte" href={`/donner/ecrire?id=${entendu.id}`}>
          <span class="rubrique">Entendu le {dateLongue(entendu.jour)}</span>
          <span class="citation">«&nbsp;{entendu.texte}&nbsp;»</span>
        </a>
      {/if}
      {#if siens.length}
        <div class="dn-entre dn-section">
          <h2 class="rubrique">Le fil</h2>
          <Oeil bind:voir />
        </div>
        <Fil passes={fil.passes} avenir={fil.avenir} {voir} />
        <h2 class="rubrique dn-section">Tous les gestes</h2>
        <div class="dn-pile">{#each siens as g (g.id)}<CarteGeste {g} {auj} {voir} />{/each}</div>
      {:else}
        <p class="dn-vide">Rien encore entre vous ici.</p>
      {/if}
    {/if}
  </Coque>
</div>

<style>
  .nom { text-align: center; margin: 8px 0 14px; }
  .nom p { margin: 4px 0 0; }
  .citation { display: block; font-family: var(--serif); font-size: 24px; line-height: 1.22; margin-top: 8px; overflow-wrap: anywhere; }
  h2 { margin: 0; }
  h2.dn-section { margin: 26px 0 12px; }
  .dn-entre h2 { margin: 0; }
</style>
