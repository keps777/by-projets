<script lang="ts">
  // « Avec eux » : lire la prière d'un autre, puis dire la sienne à sa manière.
  import Coque from '../../commun/Coque.svelte';
  import Verset from '../composants/Verset.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { VOIX, type Voix } from '../contenu/voix.ts';
  import { ajouterLigne } from '../magasin.svelte.ts';
  import { phraseAmorcee } from '../logique.ts';
  import { refAffichee } from '../versets.ts';
  import { onglets } from '../onglets.ts';

  let { id = '' }: { id?: string } = $props();
  const voix = $derived(VOIX.find((v) => v.id === id));
  let saisies = $state<string[]>([]);
  $effect(() => { void id; saisies = []; });

  function ajouter(v: Voix) {
    const phrases = v.amorces.map((a, i) => ({ cle: `eux.${v.id}.${i}`, texte: phraseAmorcee(a, saisies[i] ?? '') })).filter((l) => l.texte);
    for (const l of phrases) ajouterLigne(l);
    routeur.aller('/priere/psaume');
  }
</script>

{#if voix}
  <Coque titre={voix.qui} surtitre={voix.quand} retour="/priere/eux"
    action={{ label: 'Ajouter à mon psaume', desactive: !saisies.some((s) => s?.trim()), onclick: () => ajouter(voix) }}>
    {#each voix.refs as ref (ref)}<div class="texte"><Verset {ref} taille="grand" /></div>{/each}
    <p class="rubrique">À toi</p>
    {#each voix.amorces as a, i (a)}
      <label><span>{a}…</span><textarea class="champ" rows="2" aria-label={`${a}…`} bind:value={saisies[i]}></textarea></label>
    {/each}
  </Coque>
{:else}
  <Coque titre="Avec eux." onglets={onglets('eux')}>
    <p class="discret">Des prières de la Bible, pour apprendre les tiennes.</p>
    <ul class="liste filets">
      {#each VOIX as v (v.id)}
        <li><a href={`/priere/eux/${v.id}`}>
          <span class="t serif-titre">{v.qui}</span><span class="d">{v.quand} · {v.refs.map(refAffichee).join(', ')}</span>
        </a></li>
      {/each}
    </ul>
  </Coque>
{/if}

<style>
  .texte { margin-bottom: 18px; }
  .rubrique { margin: 24px 0 6px; }
  label { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
  label span { font-family: var(--serif); font-style: italic; font-size: 19px; }
  li a { display: flex; flex-direction: column; justify-content: center; gap: 2px; min-height: 66px; padding: 10px 0; color: var(--encre); text-decoration: none; }
  .t { font-size: 22px; }
  .d { font-size: 13px; color: var(--gris); }
</style>
