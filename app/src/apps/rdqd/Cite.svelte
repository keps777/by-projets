<script lang="ts">
  // La citation d'un passage au cahier, avec ses surlignages quand on retrouve sa version (spec §38).
  import { chargerLivre } from '../../data/actions/bible.ts';
  import TexteMarque from '../ma-bible/composants/TexteMarque.svelte';
  import { etats, marqueDe, surveiller } from '../ma-bible/surlignages.ts';
  import { versionChoisie } from './etat.svelte.ts';
  import { citer, type Bloc } from './modele.ts';

  let { b }: { b: Bloc } = $props();
  const lus = $derived((surveiller(), etats()));
  const aDesMarques = $derived([...lus.keys()].some((k) => k.startsWith(`${b.l}.`)));
  let trouve = $state.raw<{ version: string; versets: string[] } | null>(null);

  $effect(() => {
    const { l, c, de, a, cite } = b;
    trouve = null;
    if (!aDesMarques || !de) return;
    let annule = false;
    void (async () => {
      for (const version of new Set([versionChoisie(), 'darby', 'lsg', 'martin', 'kjv'])) {
        const versets = (await chargerLivre(version, l).catch(() => null))?.[c - 1];
        if (annule) return;
        if (versets && citer(versets, de, a) === cite) { trouve = { version, versets }; return; }
      }
    })();
    return () => { annule = true; };
  });
</script>

<p class="cite">« {#if trouve}{#each trouve.versets.slice(b.de - 1, b.a) as t, i (i)}{@const m = marqueDe(lus, b.l, trouve.version, b.c, b.de + i)}{#if i}{' '}{/if}<TexteMarque texte={t.trim()} k={m.k} mots={m.mots} />{/each}{:else}{b.cite}{/if} »</p>

<style>
  .cite { font-family: var(--serif); font-size: 15px; line-height: 1.42; color: var(--gris); margin-top: 5px; overflow-wrap: anywhere; }
</style>
