<script lang="ts">
  // « Aa » : la taille du texte, le surligneur, les couleurs, le hors ligne.
  import Volet from '../../../ui/Volet.svelte';
  import { TAILLES, type Reglages } from '../reglages.ts';
  import { FICHIERS, garderHorsLigne, presents } from '../horsligne.ts';

  let { ouvert, reglages, changer, onnommer, onfermer }: {
    ouvert: boolean; reglages: Reglages; changer: (p: Partial<Reglages>) => void; onnommer: () => void; onfermer: () => void;
  } = $props();
  const rang = $derived(TAILLES.indexOf(reglages.taille));
  let gardes = $state<number | null>(null);
  $effect(() => { if (ouvert) void presents().then((n) => (gardes = n)); });
  async function garder() { gardes = null; gardes = await garderHorsLigne(); }
</script>

<Volet {ouvert} {onfermer} label="Réglages de lecture">
  <h2>Lecture</h2>
  <div class="taille">
    <button type="button" class="rond" aria-label="Texte plus petit" disabled={rang <= 0} onclick={() => changer({ taille: TAILLES[rang - 1] })}>A−</button>
    <p style:font-size={`${reglages.taille}px`}>Au commencement était la Parole.</p>
    <button type="button" class="rond" aria-label="Texte plus grand" disabled={rang >= TAILLES.length - 1} onclick={() => changer({ taille: TAILLES[rang + 1] })}>A+</button>
  </div>
  <button type="button" class="choix" class:fort={reglages.surligneur} aria-pressed={reglages.surligneur} onclick={() => changer({ surligneur: !reglages.surligneur })}>Surligneur : un toucher surligne</button>
  <button type="button" class="choix" onclick={onnommer}>Nommer mes couleurs</button>
  {#if gardes === FICHIERS.length}<p class="discret">Louis Segond et Darby sont sur cet appareil : lisibles sans réseau.</p>
  {:else}
    <button type="button" class="choix" disabled={gardes === null} onclick={garder}>Garder les deux Bibles hors ligne</button>
    <p class="discret">{gardes === null ? 'Vérification…' : `${gardes} livres sur ${FICHIERS.length} sur cet appareil.`}</p>
  {/if}
</Volet>

<style>
  .taille { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .taille p { flex: 1; text-align: center; font-family: var(--serif); line-height: 1.4; }
</style>
