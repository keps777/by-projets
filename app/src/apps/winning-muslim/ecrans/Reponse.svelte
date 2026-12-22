<script lang="ts">
  // Une question : écoute, précise, montre un verset, demande.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Frise from '../composants/Frise.svelte';
  import { BASE, ecran } from '../etat.svelte.ts';
  import { VERSETS } from '../contenu/versets.ts';
  import type { Question } from '../contenu/questions.ts';

  let { question: q }: { question: Question } = $props();
  const montre = $derived(VERSETS[q.montre]);
  const aussi = $derived(q.aussi ? VERSETS[q.aussi] : null);
  let ici = $state(2);
  const NOMS = ['Écoute', 'Précise', 'Montre', 'Demande'];
</script>

<Coque titre={q.titre} surtitre="Sa question" retour={`${BASE}/direct`}
  secondaire={{ label: 'M’entraîner', onclick: () => routeur.aller(`${BASE}/exercice/${q.id}`) }}
  action={{ label: 'Noter la rencontre', onclick: () => { ecran.feuille = { type: 'rencontre', question: q.id }; } }}>
  {#if q.id === 'bible'}<Frise />{/if}

  <ol class="chemin">
    {#each NOMS as nom, i (nom)}
      <li class:ici={ici === i} class:avant={i < ici}>
        <span class="noeud" aria-hidden="true"></span>
        <button type="button" class="carte" aria-current={ici === i ? 'step' : undefined} onclick={() => { ici = i; }}>
          <span class="rubrique">{i + 1} · {nom}</span>
          {#if i === 0}
            <span class="serif">{q.ecoute.texte}</span><span class="note">{q.ecoute.source}</span>
          {:else if i === 1}
            <span class="serif">{q.precise}</span>
          {:else if i === 2}
            <span class="serif">« {montre.texte} »</span><span class="note">{montre.ref}</span>
            {#if aussi}<span class="serif">« {aussi.texte} »</span><span class="note">{aussi.ref}</span>{/if}
          {:else}
            <span class="serif">« {q.demande.texte} »</span>{#if q.demande.note}<span class="note">{q.demande.note}</span>{/if}
          {/if}
        </button>
      </li>
    {/each}
  </ol>
  <p class="centre"><a class="lien" href={`${BASE}/montrer/${q.montre}`}>Montrer le verset en grand</a></p>

  <div class="carte ligne garde">
    <span class="croix" aria-hidden="true">×</span>
    <span><b>{q.garde.titre}</b><br><span class="petit">{q.garde.texte}</span></span>
  </div>

  <p class="rubrique savoir">À savoir</p>
  <div class="filets">
    {#each q.aSavoir as s (s)}<p class="fait">{s}</p>{/each}
  </div>
</Coque>

<style>
  .chemin { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
  li { position: relative; padding-left: 34px; }
  li:not(:last-child)::after { content: ''; position: absolute; left: 10px; top: 50%; height: calc(100% + 12px); border-left: 2px dotted var(--gris); }
  li.avant:not(:last-child)::after { border-left: 3px solid var(--encre); left: 9.5px; }
  .noeud { position: absolute; z-index: 1; left: 0; top: 50%; width: 22px; height: 22px; box-sizing: border-box; margin-top: -11px; border-radius: 11px; background: var(--papier); border: 2px solid var(--gris); }
  li.avant .noeud { background: var(--encre); border-color: var(--encre); }
  li.ici .noeud { background: var(--rouge); border-color: var(--rouge); }
  button.carte { display: flex; flex-direction: column; gap: 6px; }
  li.ici button.carte { background: var(--encre); color: var(--papier); border-color: var(--encre); }
  li.ici :global(.rubrique), li.ici .note { color: inherit; opacity: 0.7; }
  .note { font-size: 12px; color: var(--gris); }
  .garde { margin-top: 6px; }
  .croix { flex: none; width: 38px; height: 38px; border-radius: 19px; border: 1px solid var(--gris); display: flex; align-items: center; justify-content: center; font-size: 20px; }
  .savoir { margin: 22px 0 4px; }
  .fait { margin: 0; padding: 10px 0; font-size: 14px; line-height: 1.5; }
  a.lien { display: inline-block; }
</style>
