<script lang="ts">
  // Une veille : le soir, les heures, et qui a dit oui.
  import Croix from './Croix.svelte';
  import { ecrireProjet, personnes } from '../magasin.svelte.ts';
  import { jourEnLettres, plage } from '../projets.ts';
  import { initiale } from '../logique.ts';
  import type { ProjetVeille } from '../modele.ts';

  let { p }: { p: ProjetVeille } = $props();
  let nom = $state('');
  const oui = $derived(p.invites.filter((i) => i.oui).length);
  const deja = (n: string) => p.invites.some((i) => i.nom.toLocaleLowerCase('fr') === n.toLocaleLowerCase('fr'));
  const proposes = $derived([...p.avec, ...personnes().map((x) => x.id)].flatMap((id, i, l) => (l.indexOf(id) === i ? personnes().find((x) => x.id === id)?.nom ?? [] : [])).filter((n) => !deja(n)));

  function inviter(n: string) {
    const t = n.trim();
    if (t && !deja(t)) ecrireProjet({ ...p, invites: [...p.invites, { nom: t, oui: false }] });
    nom = '';
  }
  const basculer = (k: number) => ecrireProjet({ ...p, invites: p.invites.map((x, i) => (i === k ? { ...x, oui: !x.oui } : x)) });
</script>

<div class="quand"><p class="sf">{jourEnLettres(p.jour)}</p><strong class="sf">{plage(p)}</strong><span>{oui} sur {p.invites.length} ont dit oui</span></div>
<div class="pile">
  {#each p.invites as x, i (x.nom)}
    <div class="carte rangee">
      <span class="pastille" aria-hidden="true">{initiale(x.nom)}</span>
      <span class="corps"><strong>{x.nom}</strong></span>
      <button type="button" class="puce" aria-pressed={x.oui} aria-label="{x.nom} a dit oui" onclick={() => basculer(i)}>{x.oui ? '✓ Oui' : 'Oui ?'}</button>
      <Croix label="Retirer {x.nom}" faire={() => ecrireProjet({ ...p, invites: p.invites.filter((_, k) => k !== i) })} />
    </div>
  {/each}
  {#if proposes.length}<div class="puces">{#each proposes as n (n)}<button type="button" class="puce" onclick={() => inviter(n)}>+ {n}</button>{/each}</div>{/if}
  <form class="ajout" onsubmit={(e) => { e.preventDefault(); inviter(nom); }}><input class="champ" aria-label="Ajouter un invité" placeholder="Ajouter un invité" maxlength="40" bind:value={nom} /><button type="submit" aria-label="Ajouter l’invité">+</button></form>
</div>

<style>
  .quand { text-align: center; margin: 4px 0 20px; flex: none; }
  .quand p { margin: 0; font-size: 20px; }
  .quand strong { display: block; font-weight: 500; font-size: 48px; line-height: 1.15; }
  .quand span { font-size: 14px; color: var(--gris); }
  .puce { flex: none; min-height: 40px; font-weight: 600; }
</style>
