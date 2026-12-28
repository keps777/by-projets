<script lang="ts">
  // Un projet : son chemin, ses heures ou ses invités.
  import Coque from '../../commun/Coque.svelte';
  import Jours from '../composants/Jours.svelte';
  import Chaine from '../composants/Chaine.svelte';
  import Veille from '../composants/Veille.svelte';
  import FeuilleProjet from '../composants/FeuilleProjet.svelte';
  import FeuillePreparer from '../composants/FeuillePreparer.svelte';
  import Partage from '../composants/Partage.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { projets } from '../magasin.svelte.ts';
  import { ui } from '../direct.svelte.ts';
  import { jourCourant } from '../projets.ts';
  import { demande } from '../messages.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const p = $derived(projets().find((x) => x.id === id));
  let feuille = $state<string | null>(null), message = $state<string | null>(null);

  const action = $derived.by(() => {
    if (!p) return null;
    if (p.type === 'chaine') return { label: 'Demander des heures', onclick: () => { message = demande(p); } };
    if (p.type === 'veille') return { label: 'Inviter à la veille', onclick: () => { message = demande(p); } };
    if (ui.direct) return { label: 'Revenir à la prière', onclick: () => routeur.aller('/ensemble/direct') };
    if (p.faits.length >= p.jours) return null;
    return { label: `Prier le jour ${jourCourant(p, aujourdhui())}`, onclick: () => { ui.preparer = { avec: [...p.avec], projet: p.id }; } };
  });
</script>

<Coque titre={p?.nom ?? 'Projet'} retour="/ensemble/projets" {action} onglets={onglets('projets')}>
  {#if p}
    {#if p.type === 'jours'}<Jours {p} />{:else if p.type === 'chaine'}<Chaine {p} />{:else}<Veille {p} />{/if}
    <div class="liens">
      {#if p.type === 'jours'}<button type="button" class="lien" onclick={() => (message = demande(p))}>Demander avec moi</button>{/if}
      <button type="button" class="lien gris" onclick={() => (feuille = p.id)}>Modifier le projet</button>
    </div>
  {:else}
    <p class="discret">Ce projet n’existe plus.</p>
    <a class="lien" href="/ensemble/projets">Voir les projets</a>
  {/if}
  <FeuilleProjet id={feuille} fermer={() => (feuille = null)} retire={() => routeur.aller('/ensemble/projets', true)} />
  <Partage texte={message} fermer={() => (message = null)} />
  <FeuillePreparer />
</Coque>

<style>
  .liens { justify-content: center; column-gap: 28px; margin-top: 8px; }
</style>
