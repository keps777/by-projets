<script lang="ts">
  // Les pierres du mois : les gestes se corrigent ici, les autres dans leur onglet.
  import { base } from '../magasin.ts';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { jourEnMots, nomMois } from '../logique.ts';
  import type { Geste, Pierre } from '../modele.ts';

  let { ouvert, liste, mois, auj, onfermer, ongeste }: { ouvert: boolean; liste: Pierre[]; mois: string; auj: string; onfermer: () => void; ongeste: (g: Geste) => void } = $props();
  const OU = { geste: 'Geste', promesse: 'Promesse tenue', question: 'Question posée', moment: 'Moment vécu', priere: 'Prière', consigne: 'Consigne faite', defi: 'Défi relevé' };
  const CHEMIN = { promesse: '/promesses', moment: '/moments', priere: '', consigne: '/consignes', defi: '/defis' };
  function ouvrir(p: Pierre) {
    onfermer();
    if (p.genre === 'geste') ongeste({ id: p.id, jour: p.jour, texte: p.texte });
    else routeur.aller(p.genre === 'question' ? `${base()}/connaitre?q=${p.n}` : `${base()}${CHEMIN[p.genre]}`);
  }
</script>

<Volet {ouvert} {onfermer} label="Les pierres du mois">
  <div class="form">
    <h2>Les pierres de {nomMois(mois)}</h2>
    {#each liste as p (p.genre + p.id)}
      <button type="button" class="ligne" onclick={() => ouvrir(p)}><strong>{p.texte}</strong><small>{OU[p.genre]} · {jourEnMots(p.jour, auj)}</small></button>
    {:else}
      <p>Aucune pierre ce mois. Un petit geste suffit pour la première.</p>
    {/each}
  </div>
</Volet>

<style>
  .ligne { display: block; width: 100%; min-height: 52px; padding: 8px 0; border: 0; border-bottom: 1px solid var(--ligne); background: none; color: var(--texte); text-align: left; }
  strong { display: block; font-size: 15px; font-weight: 500; }
  small { display: block; margin-top: 2px; font-size: 12px; color: var(--muted); }
</style>
