<script lang="ts">
  import type { Verset } from '../contenu.ts';
  let { verset, taille = 21 }: { verset: Verset; taille?: number } = $props();
</script>

<blockquote>
  <p style:font-size="{taille}px">« {verset.texte} »</p>
  <cite>{verset.ref}</cite>
</blockquote>

<style>
  blockquote { margin: 0; text-align: center; flex: none; }
  p { margin: 0; font-family: var(--serif); line-height: 1.35; text-wrap: balance; }
  cite { display: block; margin-top: 6px; font-style: normal; font-size: 12px; color: var(--gris); }
</style>
