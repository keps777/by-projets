<script lang="ts">
  // « Je n'ai pas envie » : le figuier nu, une seule chose, ou rester juste là.
  import Nu from '../composants/Nu.svelte';
  import Verset from '../composants/Verset.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { VERSETS } from '../contenu.ts';
  import { ajouterLigne, arreterChrono, commencerChrono, etatChrono, secondesChrono } from '../magasin.svelte.ts';
  import { dureeChrono, phraseLibre } from '../logique.ts';
  import { ui } from '../etat.svelte.ts';

  let texte = $state('');
  let entendu = $state(false);
  let la = $state(false);
  const reste = $derived(la && etatChrono() === 'cours');

  function dire() {
    const phrase = phraseLibre(texte);
    if (!phrase) return;
    ajouterLigne(phrase);
    texte = '';
    entendu = true;
  }
  function rester() {
    if (!ui.priere && etatChrono() === 'repos') commencerChrono();
    la = true;
  }
  function amen() {
    if (la && !ui.priere && etatChrono() === 'cours') { arreterChrono(); ui.fin = true; }
    routeur.aller('/priere');
  }

  // Un arbre nu, branche après branche.
  const branches: { d: string; ep: number }[] = [];
  function pousser(x: number, y: number, angle: number, long: number, ep: number, n: number) {
    const a = (angle * Math.PI) / 180, x2 = x + long * Math.cos(a), y2 = y + long * Math.sin(a);
    branches.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, ep });
    if (!n) return;
    pousser(x2, y2, angle - 30 - 6 * (n % 2), long * 0.74, ep * 0.66, n - 1);
    pousser(x2, y2, angle + 24 + 8 * (n % 3), long * 0.7, ep * 0.66, n - 1);
  }
  pousser(196, 262, -92, 72, 7, 5);
</script>

{#snippet pied()}
  {#if entendu || la}
    <button type="button" class="noir" onclick={amen}>Amen</button>
  {:else}
    <button type="button" class="second" onclick={rester}>Juste là</button>
    <button type="button" class="noir" disabled={!texte.trim()} onclick={dire}>La Lui dire</button>
  {/if}
{/snippet}

<Nu fermer={() => routeur.retour('/priere')} {pied}>
  <h1 class="sr">Je n’ai pas envie</h1>
  <svg viewBox="0 0 392 270" role="img" aria-label="Un figuier nu">
    {#each branches as b, i (i)}<path d={b.d} stroke={b.ep > 3 ? 'var(--encre)' : b.ep > 1.6 ? 'var(--gris)' : 'var(--moyen)'} stroke-width={b.ep.toFixed(1)} stroke-linecap="round" />{/each}
    <path d="M40 262H352" stroke="var(--trait)" /><circle cx="262" cy="240" r="7" fill="var(--rouge)" />
  </svg>
  {#if la}
    <div class="la">
      <p class="temps" role="timer">{reste ? dureeChrono(secondesChrono()) : ''}</p>
      <p class="mot">Je suis là.</p>
    </div>
  {:else if entendu}
    <div class="la"><p class="temps">✓</p><p class="mot">Il t’a entendu.</p></div>
  {:else}
    <div class="versets"><Verset verset={VERSETS.figuier} /><Verset verset={VERSETS.toutefois} taille={26} /></div>
    <p class="mot pousse">Une seule chose.</p>
    <form onsubmit={(e) => { e.preventDefault(); dire(); }}><input class="ligne-ecrite" aria-label="Merci pour" placeholder="Merci pour…" enterkeyhint="done" bind:value={texte} /></form>
  {/if}
</Nu>

<style>
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  svg { display: block; width: 100%; flex: none; max-height: 34vh; }
  .versets { display: flex; flex-direction: column; gap: 20px; margin-top: 16px; }
  .mot { margin: 0; text-align: center; font-family: var(--serif); font-size: 26px; }
  .pousse { margin-top: auto; padding-top: 16px; }
  form { flex: none; }
  .la { margin: auto 0; text-align: center; }
  .temps { margin: 0 0 14px; font-family: var(--serif); font-size: 84px; line-height: 1; color: var(--gris); font-variant-numeric: tabular-nums; }
</style>
