<script lang="ts">
  // Une réponse : un chemin en cinq temps, et la seule phrase à dire maintenant.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { etapesDe, reponseParId } from '../contenu/reponses.ts';
  import { onglets } from '../onglets.ts';
  import Chemin from './Chemin.svelte';

  let { id }: { id: string } = $props();
  const r = $derived(reponseParId(id));
  const etapes = $derived(r ? etapesDe(r) : []);
  let pas = $state(0);
  const ici = $derived(etapes[pas]);
  const fin = $derived(pas === etapes.length - 1);
</script>

<Coque surtitre={r ? 'On te dit' : ''} titre={r ? `« ${r.titre} »` : 'Réponse introuvable'} retour="/winning/avec" onglets={onglets('accueil')}
  action={r ? { label: fin ? 'Montrer le pont' : 'Étape suivante', onclick: () => (fin ? routeur.aller('/winning/montrer') : pas++) } : null}>
  {#if r && ici}
    <Chemin etapes={etapes.map((e, i) => ({ nom: e.nom, detail: e.detail, etat: i < pas ? 'fait' as const : i === pas ? 'ici' as const : 'avenir' as const, onclick: () => (pas = i) }))} />
    <section class="carte dire" aria-live="polite">
      <p class="rubrique">À dire maintenant</p>
      <p class="phrase serif-titre" class:longue={ici.dire.length > 90} data-testid="a-dire">{ici.dire}</p>
      {#if ici.verset}<p class="note">{ici.verset.ref} · Louis Segond 1910</p>{/if}
      <p class="note puis">{ici.puis}</p>
    </section>
  {:else}
    <p class="vide">Cette réponse n’existe pas. Reviens à la liste.</p>
  {/if}
</Coque>

<style>
  .dire { margin-top: 18px; }
  .phrase { font-size: 25px; line-height: 1.22; margin-top: 8px; }
  .phrase.longue { font-size: 20px; line-height: 1.4; }
  .puis { margin-top: 8px; font-size: 13px; }
</style>
