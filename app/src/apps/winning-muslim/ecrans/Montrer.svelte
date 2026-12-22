<script lang="ts">
  // Un verset en grand, à tourner vers l'ami : aucun prénom, aucun menu.
  import Coque from '../../commun/Coque.svelte';
  import { BASE } from '../etat.svelte.ts';
  import { VERSETS, type VersetId } from '../contenu/versets.ts';

  let { depart }: { depart?: string } = $props();
  const CHOIX: VersetId[] = ['parole', 'image', 'peche', 'pecheurs', 'repentez', 'grace', 'donne', 'herbe', 'unique', 'nom', 'parFils', 'veut'];
  const rang = () => Math.max(0, CHOIX.indexOf(depart as VersetId));
  let i = $state(rang());
  const v = $derived(VERSETS[CHOIX[i]]);
  const tourner = (pas: number) => { i = (i + pas + CHOIX.length) % CHOIX.length; };
</script>

<Coque titre="Lis avec moi" retour={`${BASE}/direct`} secondaire={{ label: '‹ Précédent', onclick: () => tourner(-1) }} action={{ label: 'Verset suivant', onclick: () => tourner(1) }}>
  <figure>
    <blockquote>« {v.texte} »</blockquote>
    <figcaption>{v.ref}</figcaption>
  </figure>
</Coque>

<style>
  figure { margin: 40px 0 0; text-align: center; }
  blockquote { margin: 0; font-family: var(--serif); font-size: 34px; line-height: 1.35; text-wrap: balance; }
  figcaption { margin-top: 18px; color: var(--gris); font-size: 16px; }
</style>
