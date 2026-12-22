<script lang="ts">
  // « Parti. » : ce qui vient de partir, et la série des soirs d'affilée.
  import Fanion from './Fanion.svelte';
  import type { JourEnvoi } from './vue.ts';

  let { copie = false, destinataire, tenus, total, heure, serie, bande, reste = 0, onfermer, onrenvoyer }: {
    /** Pas de feuille de partage : le texte est dans le presse-papiers. */
    copie?: boolean; destinataire: string; tenus: number; total: number; heure: string; serie: number; bande: JourEnvoi[];
    /** Jour passé rattrapé : les autres jours qui attendent encore. */
    reste?: number; onfermer: () => void; onrenvoyer: () => void;
  } = $props();

  const rayon = (i: number, r: number) => { const a = (2 * Math.PI * i) / 72; return `${(130 + r * Math.cos(a)).toFixed(1)} ${(130 + r * Math.sin(a)).toFixed(1)}`; };
  const viser = (b: HTMLButtonElement) => b.focus({ preventScroll: true });
</script>

<div class="parti" role="dialog" aria-modal="true" aria-label="Compte-rendu parti">
  <span class="ruban" aria-hidden="true"></span>
  <svg class="sceau" viewBox="0 0 260 260" aria-hidden="true">
    {#each Array(72) as _, i (i)}<path class="trait" class:fort={i % 6 === 0} d="M{rayon(i, i % 6 ? 112 : 106)}L{rayon(i, 126)}" />{/each}
    <circle class="plein" cx="130" cy="130" r="94" />
    <circle class="points" cx="130" cy="130" r="84" />
    <path class="signe" d="M98 72H162V190L130 164L98 190Z" />
    <path class="coche" d="M113 118l12 12 23-25" />
  </svg>
  <h2>{copie ? 'Copié.' : 'Parti.'}</h2>
  <p class="detail">{destinataire} · {tenus}/{total} tenus · {heure}</p>
  {#if copie}<p class="detail">Colle-le dans WhatsApp.</p>{/if}
  {#if reste}
    <p class="serie"><span class="nombre">{reste}</span> jour{reste > 1 ? 's' : ''} encore à envoyer</p>
  {:else}
    <p class="serie"><span class="nombre">{serie}</span> soir{serie > 1 ? 's' : ''} d’affilée</p>
    <div class="bande" aria-hidden="true">
      {#each bande as j, i (j.jour)}<Fanion w={17} h={30} etat={j.etat} repere={i === bande.length - 1} />{/each}
    </div>
  {/if}
  <figure>
    <blockquote>« Les apôtres, s’étant rassemblés auprès de Jésus, lui racontèrent tout ce qu’ils avaient fait et tout ce qu’ils avaient enseigné. »</blockquote>
    <figcaption>Marc 6:30</figcaption>
  </figure>
  <button type="button" class="fini" onclick={onfermer} use:viser>Terminé</button>
  <button type="button" class="encore" onclick={onrenvoyer}>Envoyer à nouveau</button>
</div>

<style>
  .parti { position: fixed; inset: 0; z-index: 45; max-width: 480px; margin: 0 auto; box-sizing: border-box; overflow-y: auto; display: flex; flex-direction: column; align-items: center; text-align: center; padding: calc(var(--haut-sûr) + 30px) 24px calc(var(--bas-sûr) + 10px); background: var(--papier); color: var(--encre); }
  .ruban { position: absolute; top: 0; right: 30px; width: 22px; height: calc(var(--haut-sûr) + 64px); background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 13px), 0 100%); }
  .sceau { flex: none; width: min(62%, 250px, 30vh); margin-top: 24px; animation: sceau 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
  .trait { stroke: var(--gris); stroke-width: 2; }
  .trait.fort { stroke: var(--encre); }
  .plein { fill: var(--encre); }
  .points { fill: none; stroke: var(--papier); stroke-width: 1.5; stroke-dasharray: 2 6; }
  .signe { fill: var(--papier); }
  .coche { fill: none; stroke: var(--encre); stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
  h2 { font-size: clamp(48px, 16vw, 68px); line-height: 1; margin: 14px 0 0; }
  .detail { margin: 6px 0 0; color: var(--gris); font-size: 15px; }
  .serie { margin: 18px 0 0; display: flex; align-items: baseline; justify-content: center; gap: 10px; font-size: 16px; }
  .nombre { font-family: var(--serif); font-size: 46px; line-height: 1; }
  .bande { display: flex; justify-content: center; gap: 4px; margin-top: 10px; }
  figure { margin: auto 8px 0; padding: 18px 0 14px; font-family: var(--serif); font-size: 17px; line-height: 1.4; }
  blockquote { margin: 0; }
  figcaption { font-family: var(--sans); font-size: 12px; color: var(--gris); margin-top: 8px; }
  .fini { flex: none; width: 100%; min-height: 56px; border-radius: 16px; border: 0; background: var(--encre); color: var(--papier); font-size: 16px; font-weight: 600; }
  .encore { flex: none; min-height: 44px; margin-top: 4px; border: 0; background: none; color: var(--gris); font-size: 14px; }
  @keyframes sceau { from { transform: scale(1.35); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .sceau { animation: none; } }
</style>
