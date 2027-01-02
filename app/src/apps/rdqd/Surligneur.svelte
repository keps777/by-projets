<script lang="ts">
  // Le texte d'un passage avec les surlignages de l'app Bible ; `choisir` montre les couleurs (spec §21, §38).
  import TexteMarque from '../ma-bible/composants/TexteMarque.svelte';
  import { COULEURS, decolorer, etats, marqueDe, nomCouleur, nomsCouleurs, surlignerRefs, surveiller } from '../ma-bible/surlignages.ts';
  import { versDarby, type Ref } from '../ma-bible/noyau/numerotation.ts';
  import type { Bloc } from './modele.ts';

  let { bloc, version, choisir = false }: { bloc: Bloc; version: string; choisir?: boolean } = $props();

  const numeros = $derived(bloc.de > 0 ? Array.from({ length: bloc.a - bloc.de + 1 }, (_, i) => bloc.de + i) : []);
  const lus = $derived((surveiller(), etats()));
  const noms = $derived((surveiller(), nomsCouleurs()));
  /** La couleur commune à tous les versets du passage. */
  const couleur = $derived.by(() => {
    const k = numeros.map((n) => marqueDe(lus, bloc.l, version, bloc.c, n).k);
    return k.length && k.every((x) => x === k[0]) ? k[0] : null;
  });
  function surligner(k: string) {
    const refs: Ref[] = numeros.flatMap((n) => versDarby(version, bloc.l, bloc.c, n));
    if (couleur === k) decolorer(bloc.l, refs); else surlignerRefs(bloc.l, refs, k);
  }
</script>

{#if bloc.cite}<span class="cite">« <TexteMarque texte={bloc.cite} k={couleur} /> »</span>{/if}
{#if choisir && numeros.length}
  <span class="teintes" role="group" aria-label="Surligner">
    {#each COULEURS as t (t.id)}<button type="button" class="teinte" style:--s={t.hex} aria-label={`Surligner en ${nomCouleur(t.id, noms).toLowerCase()}`} aria-pressed={couleur === t.id} onclick={() => surligner(t.id)}></button>{/each}
  </span>
{/if}

<style>
  .cite { display: block; font-family: var(--serif); font-size: 16px; line-height: 1.6; color: var(--gris); margin-top: 4px; overflow-wrap: anywhere; }
  .teintes { display: flex; gap: 8px; margin-top: 8px; }
  .teinte { width: 40px; height: 40px; padding: 0; border-radius: 20px; border: 7px solid var(--carte-papier); outline: 1px solid var(--trait); outline-offset: -6px; background: var(--s); }
  .teinte[aria-pressed='true'] { border-color: var(--encre); }
</style>
