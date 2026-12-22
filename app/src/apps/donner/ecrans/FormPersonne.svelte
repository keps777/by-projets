<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrirePersonne, nouveau, personne, supprimerPersonne } from '../depot.ts';
  import { LIENS } from '../modele.ts';

  let { id = '' }: { id?: string } = $props();
  const ancienne = (() => personne(id))();
  let prenom = $state(ancienne?.prenom ?? '');
  let lien = $state(ancienne?.lien ?? '');

  function enregistrer() {
    if (!prenom.trim()) return;
    const p = ecrirePersonne({ id: ancienne?.id ?? nouveau(), prenom, lien });
    if (ancienne) routeur.retour(`/donner/personne/${p.id}`);
    else routeur.aller(`/donner/personne/${p.id}`, true);
  }
  function effacer() {
    if (!ancienne) return;
    supprimerPersonne(ancienne.id);
    routeur.aller('/donner', true);
  }
</script>

<Coque titre={ancienne ? 'Modifier' : 'Qui ?'} retour="/donner" action={{ label: 'Enregistrer', onclick: enregistrer, desactive: !prenom.trim() }}>
  <div class="dn-champs">
    <label for="dn-prenom">Prénom</label>
    <input id="dn-prenom" class="champ" maxlength="40" bind:value={prenom} />
    <label for="dn-lien">Lien</label>
    <input id="dn-lien" class="champ" maxlength="40" placeholder="Pasteur, mentor, voisin…" bind:value={lien} />
    <div class="puces">
      {#each LIENS as l (l)}<button type="button" class="puce" aria-pressed={lien === l} onclick={() => (lien = l)}>{l}</button>{/each}
    </div>
  </div>
  <p class="discret">Le prénom et le lien suffisent : rien de délicat.</p>
  {#if ancienne}
    <p class="discret">La supprimer efface aussi ses notes et les gestes prévus. Les gestes déjà faits restent au jardin, sans nom.</p>
    <Supprimer libelle="Supprimer cette personne" confirmer={effacer} />
  {/if}
</Coque>

<style>
  .puces { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
</style>
