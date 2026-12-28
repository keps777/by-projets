<script lang="ts">
  // Coller une veille (celle que Claude prépare) dans la zone d'un agent. Rien n'est envoyé nulle part (spec §44).
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { agents, collerVeille } from '../depot.ts';
  import { enTete, lireVeille } from '../logique.ts';
  import type { IdAgent } from '../modele.ts';

  let { agentId = null, onfermer, onrange }: { /** null : choisir l'agent (ou le deviner d'après l'en-tête). */ agentId?: IdAgent | null; onfermer: () => void; onrange?: (agent: IdAgent) => void } = $props();
  const tous = agents().filter((a) => a.genre === 'veille');
  let texte = $state('');
  let choisi = $state<IdAgent | null>((() => agentId)());
  const points = $derived(lireVeille(texte));
  const devine = $derived.by(() => {
    const nom = enTete(texte)?.toLowerCase();
    return nom ? tous.find((a) => a.nom.toLowerCase() === nom || a.theme.toLowerCase().includes(nom))?.id ?? null : null;
  });
  const cible = $derived(agentId ?? choisi ?? devine);

  function ranger(e: SubmitEvent) {
    e.preventDefault();
    if (!cible) return;
    if (!collerVeille(cible, texte)) { dire('Rien à ranger dans ce texte'); return; }
    dire('Veille rangée');
    onrange?.(cible);
    onfermer();
  }
</script>

<Volet ouvert {onfermer} label="Coller une veille">
  <form class="forme" onsubmit={ranger}>
    <h2>Coller une veille</h2>
    <textarea class="champ" aria-label="Texte de la veille" rows="9" bind:value={texte} placeholder={'## Le titre\nEn clair : …\nCe que ça implique : …\nSource : https://…'}></textarea>
    {#if !agentId}
      <div class="puces" role="group" aria-label="Agent">
        {#each tous as a (a.id)}<button type="button" class="puce" aria-pressed={cible === a.id} onclick={() => (choisi = a.id)}>{a.nom}</button>{/each}
      </div>
    {/if}
    {#if texte.trim()}<p class="rappel">{points.length === 1 ? '1 point trouvé' : `${points.length} points trouvés`}{points.length ? ` : ${points.map((p) => p.titre).slice(0, 3).join(', ')}${points.length > 3 ? '…' : ''}` : ''}</p>{/if}
    <button type="submit" class="valider" disabled={!cible || !points.length}>Ranger la veille</button>
    <p class="rappel">Colle ici la veille que Claude t’envoie. Chaque point garde son titre, « En clair », « Ce que ça implique » et sa source.</p>
  </form>
</Volet>
