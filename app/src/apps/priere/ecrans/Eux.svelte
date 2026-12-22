<script lang="ts">
  // « Prier avec eux » : des prières de la Bible pour apprendre les siennes.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterLigne } from '../magasin.svelte.ts';
  import { VOIX } from '../contenu.ts';
  import { phraseAmorcee } from '../logique.ts';

  let { id }: { id?: string } = $props();
  const voix = $derived(VOIX.find((v) => v.id === id) ?? VOIX[1]);
  let texte = $state('');
  let fait = $state(false);
  $effect(() => { void id; texte = ''; fait = false; });

  function dire() {
    const phrase = phraseAmorcee(voix.amorce, texte);
    if (!phrase) return;
    ajouterLigne(phrase);
    texte = '';
    fait = true;
  }
</script>

<Coque titre="Avec eux." surtitre="Prier avec eux" retour="/priere/cahier" action={{ label: fait ? '✓ Dans ton psaume' : 'Ajouter à mon psaume', onclick: dire, desactive: !texte.trim() }}>
  <div class="pile">
    <span class="feuillet un" aria-hidden="true"></span><span class="feuillet deux" aria-hidden="true"></span>
    <article class="carte">
      <h2 class="serif">{voix.qui}</h2>
      <span class="petit">{voix.verset.ref}</span>
      <p class="serif">« {voix.verset.texte} »</p>
    </article>
  </div>
  <div class="puces" role="group" aria-label="Avec qui">
    {#each VOIX as v (v.id)}<button type="button" class="puce" aria-pressed={v.id === voix.id} onclick={() => routeur.aller(`/priere/eux/${v.id}`, true)}>{v.court}</button>{/each}
  </div>
  <form class="pousse" onsubmit={(e) => { e.preventDefault(); dire(); }}>
    <p class="amorce serif">{voix.amorce}</p>
    <input class="ligne-ecrite" aria-label="À toi" placeholder="À toi…" enterkeyhint="done" bind:value={texte} oninput={() => (fait = false)} />
  </form>
</Coque>

<style>
  .pile { position: relative; padding-top: 20px; flex: none; }
  .feuillet { position: absolute; top: 0; left: 30px; right: 30px; height: 40px; border: 1px solid var(--trait); border-radius: 16px; }
  .deux { top: 10px; left: 15px; right: 15px; background: var(--papier); }
  article { position: relative; min-height: 270px; box-sizing: border-box; padding: 22px 24px; display: flex; flex-direction: column; }
  h2 { margin: 0; font-size: 30px; font-weight: 500; }
  article p { flex: 1; display: flex; align-items: center; margin: 12px 0 0; font-size: 26px; line-height: 1.32; }
  .puces { margin-top: 16px; flex: none; }
  .puces .puce { font-size: 13px; }
  .pousse { margin-top: auto; padding-top: 16px; flex: none; }
  .amorce { margin: 0; font-style: italic; font-size: 19px; color: var(--gris); }
</style>
