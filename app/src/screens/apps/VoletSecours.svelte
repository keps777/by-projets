<script lang="ts">
  // L'application ne s'est pas ouverte : son site, ou un raccourci iOS à la place (spec §49.6).
  import Volet from '../../ui/Volet.svelte';
  import type { Lien } from './logique.ts';

  let { lien, site, onraccourci, onfermer }: { lien: Lien; site: string | null; onraccourci: () => void; onfermer: () => void } = $props();
</script>

<Volet ouvert {onfermer} label="Elle ne s’est pas ouverte">
  <h2 class="titre">{lien.nom} ne s’est pas ouverte ?</h2>
  <p class="muted">L’application n’est peut-être pas installée, ou n’accepte pas cette adresse.</p>
  {#if site}<a class="principal" href={site} target="_blank" rel="noopener noreferrer" onclick={onfermer}>Ouvrir le site</a>{/if}
  <button type="button" class="second" onclick={onraccourci}>Passer par un raccourci</button>
  <button type="button" class="second" onclick={onfermer}>Fermer</button>
</Volet>

<style>
  p { font-size: 14px; line-height: 1.5; }
</style>
