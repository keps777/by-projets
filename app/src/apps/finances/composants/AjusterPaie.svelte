<script lang="ts">
  // Ajuster les montants de cette paie seulement.
  import { untrack } from 'svelte';
  import { champ, lireMontant } from '../logique/argent.ts';
  import { vue } from '../etat.svelte.ts';
  import type { Paie } from '../logique/types.ts';
  import Montant from './Montant.svelte';

  let { depart, onchange }: { depart: Paie; onchange: (p: Paie) => void } = $props();
  const copie = () => $state.snapshot(depart) as Paie;
  const p = copie();
  let dime = $state(champ(p.dime));
  let offrande = $state(champ(p.offrande));
  let objectifs = $state(Object.fromEntries(vue.tout.objectifs.map((o) => [o.id, champ(p.objectifs[o.id] ?? 0)])));
  let enveloppes = $state(Object.fromEntries(vue.tout.enveloppes.map((e) => [e.id, champ(p.enveloppes[e.id] ?? e.parPaie)])));

  // Un champ vide ou illisible vaut zéro.
  const lu = (t: string) => lireMontant(t) ?? 0;
  const tous = (r: Record<string, string>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, lu(v)]));
  $effect(() => {
    const x = { ...p, dime: lu(dime), offrande: lu(offrande), objectifs: tous(objectifs), enveloppes: tous(enveloppes) };
    // Seuls les champs relancent : la page compare avec sa propre répartition sans que cela nous rappelle.
    untrack(() => onchange(x));
  });
</script>

<div class="deux"><Montant libelle="Dîme" bind:valeur={dime} /><Montant libelle="Offrande" bind:valeur={offrande} /></div>
{#each vue.tout.objectifs as o (o.id)}<Montant libelle={`Objectif : ${o.nom}`} bind:valeur={objectifs[o.id]} />{/each}
{#each vue.tout.enveloppes as e (e.id)}<Montant libelle={`Enveloppe : ${e.nom}`} bind:valeur={enveloppes[e.id]} />{/each}
