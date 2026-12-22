<script lang="ts">
  // Un chemin vertical : ce qui est fait, où l'on est (le rouge), ce qui vient. Sert aux réponses et aux personnes.
  interface Etape { nom: string; detail: string; etat: 'fait' | 'ici' | 'avenir'; onclick?: () => void; label?: string }
  let { etapes }: { etapes: Etape[] } = $props();
</script>

<ol>
  {#each etapes as e, i (i)}
    <li class={e.etat} aria-current={e.etat === 'ici' ? 'step' : undefined}>
      <button type="button" disabled={!e.onclick} onclick={e.onclick} aria-label={e.label}>
        <span class="rond" aria-hidden="true">{e.etat === 'fait' ? '✓' : ''}</span>
        <span><b>{e.nom}</b>{#if e.detail}<small>{e.detail}</small>{/if}</span>
      </button>
    </li>
  {/each}
</ol>

<style>
  ol { list-style: none; margin: 0; padding: 0; }
  li { position: relative; }
  li:not(:last-child)::after { content: ''; position: absolute; left: 13px; top: 36px; bottom: -8px; width: 2px; background: var(--trait); }
  li.fait:not(:last-child)::after { background: var(--encre); }
  button { display: flex; gap: 16px; align-items: flex-start; width: 100%; min-height: 58px; padding: 8px 0; background: none; border: 0; text-align: left; color: var(--encre); }
  button:disabled { opacity: 1; cursor: default; }
  .rond { flex: none; box-sizing: border-box; width: 28px; height: 28px; border-radius: 14px; border: 2px solid var(--trait); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; background: var(--papier); }
  .fait .rond { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .ici .rond { border-color: var(--rouge); }
  .ici .rond::after { content: ''; width: 12px; height: 12px; border-radius: 6px; background: var(--rouge); }
  b { display: block; font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
  small { display: block; margin-top: 3px; font-size: 13px; color: var(--gris); }
  .avenir b { color: var(--gris); font-weight: 500; }
</style>
