<script lang="ts">
  // « Ce qu'il reçoit » : le message comme sur WhatsApp, ou le texte exact ; copier ou envoyer.
  import { copier } from './partage.ts';
  import { commeSurWhatsApp } from './vue.ts';

  let { ouvert, surtitre = 'Ce que recevra', titre, texte, cta, desactive = false, libelleCopie = 'Copier le texte', onfermer, onenvoyer, oncopie }: {
    ouvert: boolean; surtitre?: string; titre: string; texte: string; cta: string; desactive?: boolean; libelleCopie?: string;
    onfermer: () => void; onenvoyer: () => void; oncopie?: () => void;
  } = $props();

  let exact = $state(false);
  const lignes = $derived(commeSurWhatsApp(texte));
  async function copierLeTexte() { if (await copier(texte)) oncopie?.(); }
  const viser = (b: HTMLButtonElement) => b.focus({ preventScroll: true });
</script>

<svelte:window onkeydown={(e) => { if (ouvert && e.key === 'Escape') onfermer(); }} />

{#if ouvert}
  <div class="plein" role="dialog" aria-modal="true" aria-label="Le message">
    <span class="ruban" aria-hidden="true"></span>
    <button type="button" class="fermer" aria-label="Fermer" onclick={onfermer} use:viser>✕</button>
    <div>
      <p class="rubrique">{surtitre}</p>
      <h2>{titre}</h2>
    </div>
    <div class="vues" role="group" aria-label="Affichage">
      <button type="button" aria-pressed={!exact} onclick={() => (exact = false)}>Comme sur WhatsApp</button>
      <button type="button" aria-pressed={exact} onclick={() => (exact = true)}>Texte exact</button>
    </div>
    <div class="defilement">
      {#if exact}
        <p class="bulle exact" data-testid="message">{texte}</p>
      {:else}
        <div class="bulle" data-testid="message-rendu">
          {#each lignes as l, i (i)}
            <div class="ligne" class:vide={!l.length}>{#each l as m, k (k)}<span class:gras={m.gras} class:italique={m.italique}>{m.t}</span>{/each}</div>
          {/each}
        </div>
      {/if}
    </div>
    <button type="button" class="copie" onclick={copierLeTexte}>{libelleCopie}</button>
    <button type="button" class="envoyer" disabled={desactive} onclick={onenvoyer}>{cta}</button>
  </div>
{/if}

<style>
  .plein { position: fixed; inset: 0; z-index: 40; max-width: 480px; margin: 0 auto; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px; padding: calc(var(--haut-sûr) + 14px) 24px calc(var(--bas-sûr) + 18px); background: var(--papier); color: var(--encre); animation: monte 0.22s ease-out; }
  .ruban { position: absolute; top: 0; right: 30px; width: 22px; height: calc(var(--haut-sûr) + 64px); background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 13px), 0 100%); }
  .fermer { align-self: flex-start; width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--trait); background: none; color: var(--encre); font-size: 18px; }
  h2 { font-size: 34px; line-height: 1.08; margin: 6px 0 0; overflow-wrap: anywhere; }
  .rubrique { margin: 0; }
  .vues { display: flex; gap: 4px; padding: 4px; border-radius: 16px; border: 1px solid var(--trait); }
  .vues button { flex: 1; min-height: 44px; border: 0; border-radius: 12px; background: none; color: var(--encre); font-size: 13px; font-weight: 700; }
  .vues button[aria-pressed='true'] { background: var(--encre); color: var(--papier); }
  .defilement { flex: 1; min-height: 0; overflow-y: auto; }
  .bulle { margin: 0; padding: 16px 18px; background: var(--cadre); border: 1px solid var(--trait); border-radius: 20px 20px 4px 20px; font-size: 14px; line-height: 1.45; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
  .bulle.exact, .ligne { white-space: pre-wrap; }
  .vide { height: 10px; }
  .gras { font-weight: 700; }
  .italique { font-style: italic; }
  .copie { min-height: 44px; border: 0; background: none; color: var(--encre); font-size: 14px; font-weight: 600; }
  .envoyer { min-height: 56px; border-radius: 16px; border: 0; background: var(--encre); color: var(--papier); font-size: 16px; font-weight: 600; }
  .envoyer:disabled { opacity: 0.35; }
  @keyframes monte { from { transform: translateY(30px); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .plein { animation: none; } }
</style>
