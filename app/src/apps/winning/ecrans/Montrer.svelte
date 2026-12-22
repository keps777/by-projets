<script lang="ts">
  // « À montrer » : le pont, dessiné en cinq temps, qu'on tourne vers la personne.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { PONT, VEUT_CROIRE } from '../contenu/pont.ts';

  let pas = $state(0);
  const t = $derived(PONT[pas]);
  const fin = $derived(pas === PONT.length - 1);
</script>

<Coque titre={t.titre} surtitre="L’Évangile · {pas + 1} sur {PONT.length}" retour="/winning/avec"
  action={fin ? { label: 'Laisser quelque chose à lire', onclick: () => routeur.aller('/winning/offrir') } : { label: 'Suivant', onclick: () => pas++ }}
  secondaire={pas > 0 ? { label: 'Revenir d’un pas', onclick: () => pas-- } : null}>
  <svg class="dessin" viewBox="0 0 392 320" role="img" aria-label={pas >= 2 ? 'La croix fait un pont entre nous et Dieu' : 'Un fossé entre nous et Dieu'}>
    <path class="bord" d="M0 150H112L104 196L114 250L102 318H0Z" />
    <path class="bord" d="M392 150H280L290 204L278 258L292 318H392Z" />
    <text x="52" y="214" class="nom">Nous</text><text x="342" y="214" class="nom">Dieu</text>
    {#if pas >= 1}<text x="164" y="224" class="mot">le péché</text><text x="164" y="246" class="mot">la mort</text>{/if}
    {#if pas >= 2}<path class="croix" d="M94 132H298V150H94Z" /><path class="croix" d="M216 66H234V292H216Z" /><text x="225" y="48" class="nom petit">Jésus</text>{/if}
    {#if pas === 3}<circle class="toi" cx="156" cy="94" r="11" /><path class="toi" d="M156 108V122" />{/if}
    {#if pas !== 3}<circle class="toi" cx="52" cy="112" r="11" /><path class="toi" d="M52 126V140" />{/if}
    {#if fin}<text x="52" y="90" class="question">Toi ?</text>{/if}
  </svg>
  <blockquote class="ecriture">« {t.texte} »</blockquote>
  <p class="note centre">{t.ref} · Louis Segond 1910</p>
  <p class="dire serif-titre">{t.dire}</p>
  {#if fin}
    <details class="carte">
      <summary>La personne veut croire ?</summary>
      <ol>{#each VEUT_CROIRE as l (l)}<li>{l}</li>{/each}</ol>
    </details>
  {/if}
</Coque>

<style>
  .bord { fill: var(--carte-papier); stroke: var(--gris); stroke-width: 1.5; }
  .croix { fill: var(--encre); }
  text { fill: var(--encre); text-anchor: middle; }
  .nom { font-family: var(--serif); font-weight: 500; font-size: 24px; }
  .nom.petit { font-size: 22px; }
  .mot { font-family: var(--sans); font-size: 15px; fill: var(--gris); }
  .question { font-family: var(--sans); font-size: 14px; font-weight: 600; }
  circle.toi { fill: var(--rouge); }
  path.toi { stroke: var(--rouge); stroke-width: 3; }
  blockquote { margin: 16px 0 8px; text-align: center; }
  .dire { text-align: center; font-size: 27px; line-height: 1.18; margin: 18px 0; text-wrap: balance; }
  summary { min-height: 30px; font-weight: 600; font-size: 15px; }
  ol { margin: 8px 0 0; padding-left: 20px; font-size: 14px; line-height: 1.5; }
</style>
