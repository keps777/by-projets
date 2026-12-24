<script lang="ts">
  // L'établi : l'affiche porte le nom de la création choisie, quatre blocs son avancement, la bobine le nombre en cours.
  import { bloc, debout, iso, type Teinte } from '../portails/iso.ts';
  import { enLignes, type Creation } from '../portails/ouvrage.ts';

  let { creation, nombre, onajouter }: { creation: Creation | null; nombre: number; onajouter: () => void } = $props();
  const plateau = bloc(196, 102, 0, 0, -16, 186, 186, 16);
  const affiche = bloc(196, 102, 20, 36, 0, 10, 92, 126);
  const titre = iso(196, 102, 30, 120, 108);
  const lignes = $derived(creation ? enLignes(creation.nom, 11, 4) : []);
  const etapes = $derived([0, 1, 2, 3].map((i) => {
    const faite = !!creation && i < creation.etape;
    const teinte: Teinte = !faite ? 'doux' : i === creation!.etape - 1 ? 'rouge' : 'moyen';
    return { i, teinte, f: bloc(196, 102, 70 + i * 28, 26, 0, 22, 44, faite ? 22 : 5) };
  }));
  const [bx, by] = iso(196, 102, 120, 134, 0);
  const label = $derived(creation
    ? `Sur l’établi : « ${creation.nom} », étape ${creation.etape} sur 4 ; ${nombre} création${nombre > 1 ? 's' : ''} en cours`
    : 'Ton établi est libre');
  const appui = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onajouter(); } };
</script>

{#snippet plan()}
  <path class="doux-2" d={plateau.gauche} /><path class="doux-3" d={plateau.droite} /><path class="doux-1" d={plateau.dessus} />
{/snippet}

<svg class="scene" viewBox="0 0 392 310" role="group" aria-label={label}>
  {@render plan()}
  {#if creation}
    <path class="fort-2" d={affiche.gauche} /><path class="fort-1" d={affiche.droite} /><path class="fort-3" d={affiche.dessus} />
    <g transform={debout(titre)}>
      {#each lignes as l, i (i)}<text class="titre sur-fort" x="0" y={i * 20 + 8} font-size="16">{l}</text>{/each}
    </g>
    {#each etapes as e (e.i)}<path class="{e.teinte}-2" d={e.f.gauche} /><path class="{e.teinte}-3" d={e.f.droite} /><path class="{e.teinte}-1" d={e.f.dessus} />{/each}
    <ellipse class="moyen-3" cx={bx} cy={by} rx="40" ry="23" />
    <path class="moyen-2" d="M{bx - 40} {by - 20}v20a40 23 0 0 0 80 0v-20z" />
    <ellipse class="moyen-1" cx={bx} cy={by - 20} rx="40" ry="23" />
    <text class="titre sur-fort" x={bx} y={by - 13} text-anchor="middle" font-size="22">{nombre}</text>
  {:else}
    <g role="button" tabindex="0" aria-label="Poser une première création" onclick={onajouter} onkeydown={appui}>
      <path class="vide-forme zone" d={affiche.gauche} /><path class="vide-forme zone" d={affiche.droite} /><path class="vide-forme zone" d={affiche.dessus} />
      <ellipse class="vide-forme zone" cx={bx} cy={by - 8} rx="40" ry="23" />
      <text class="gris" x="262" y="204" text-anchor="middle" font-size="14">Établi libre</text>
    </g>
  {/if}
</svg>

<style>
  .scene .zone { fill: transparent; }
</style>
