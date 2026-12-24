<script lang="ts">
  // Des repères avant un message vocal enregistré dans WhatsApp ; l'application n'enregistre rien (spec §34).
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { repondu } from '../depot.ts';
  import { lienWhatsApp } from '../logique.ts';
  import type { Personne } from '../modele.ts';

  let { ouvert, p, onfermer }: { ouvert: boolean; p: Personne | null; onfermer: () => void } = $props();
  const titre = $derived(p ? `Un vocal pour ${p.prenom}` : 'Vocal');
</script>

<Volet ouvert={ouvert && !!p} {onfermer} label={titre}>
  {#if p}
    <div class="formulaire">
      <h2>{titre}</h2>
      {#if p.question}<p class="question">« {p.question} »</p>{/if}
      <ol class="reperes">
        <li>Dis son prénom et remercie pour sa franchise.</li>
        <li>Redis sa question avec tes mots.</li>
        <li>Une seule chose vraie, avec un verset.</li>
        <li>Propose le prochain pas.</li>
      </ol>
      <a class="valider" href={lienWhatsApp(`Salut ${p.prenom} !`)} target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp</a>
      <p class="discret">Choisis la conversation, puis enregistre ton vocal là-bas. Ici, aucun son n’est gardé.</p>
      {#if p.attend}<button type="button" class="bouton" onclick={() => { repondu(p!.id); dire('Noté : tu as répondu.'); onfermer(); }}>J’ai envoyé mon vocal</button>{/if}
    </div>
  {/if}
</Volet>
