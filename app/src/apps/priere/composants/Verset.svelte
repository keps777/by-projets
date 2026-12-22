<script lang="ts">
  import { refAffichee, texteDe } from '../versets.ts';
  let { ref, taille = 'normal' }: { ref: string; taille?: 'normal' | 'petit' | 'grand' } = $props();
</script>

<blockquote class={taille}>
  <p class="ecriture">« {texteDe(ref)} »</p>
  <cite>{refAffichee(ref)}</cite>
</blockquote>

<style>
  blockquote { margin: 0; }
  p { margin: 0; }
  cite { display: block; margin-top: 4px; font-style: normal; font-size: 13px; color: var(--gris); }
  .petit p.ecriture { font-size: 17px; line-height: 1.5; }
  .grand p.ecriture { font-size: 22px; line-height: 1.45; }
</style>
