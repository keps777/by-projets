<script lang="ts">
  // La journée d'un coup d'œil : la mesure d'aujourd'hui en très grand, l'objectif du jour s'il existe.
  let { titre = 'Aujourd’hui', href, aria, valeur, cible = '', pct = null, reste, discret = false, gauche = '', droite = '' }: {
    /** « Cette semaine » pour une application qui se lit à la semaine. */ titre?: string;
    href: string; aria: string; valeur: string;
    /** « sur 45 min » */ cible?: string;
    /** La barre, de 0 à 100 ; null sans objectif. */ pct?: number | null;
    reste: string; discret?: boolean; gauche?: string; droite?: string;
  } = $props();
</script>

<a class="carte grand-jour" {href} aria-label={aria}>
  <span class="rubrique">{titre}</span>
  <span class="grand"><b class="sf">{valeur}</b>{#if cible}<span class="cible">{cible}</span>{/if}</span>
  {#if pct !== null}<span class="barre" aria-hidden="true"><i style:width="{Math.min(100, pct)}%"></i></span>{/if}
  <span class="reste" class:gris={discret}>{reste}</span>
  {#if gauche || droite}<span class="pied"><span>{gauche}</span><span>{droite}</span></span>{/if}
</a>

<style>
  .grand-jour { display: flex !important; flex-direction: column; flex: none; padding-top: 14px; color: var(--encre); text-decoration: none; }
  .rubrique { display: block; margin-bottom: 6px; }
  .grand { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 12px; }
  b { font-family: var(--serif); font-weight: 500; font-size: 72px; line-height: 1.05; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .cible { font-size: 18px; color: var(--gris); white-space: nowrap; }
  .barre { display: block; height: 10px; margin-top: 8px; border-radius: 5px; background: var(--trait); overflow: hidden; }
  .barre i { display: block; height: 100%; border-radius: 5px; background: var(--encre); }
  .reste { margin-top: 8px; font-size: 17px; font-weight: 600; }
  .reste.gris { font-weight: 400; font-size: 14px; color: var(--gris); }
  .pied { display: flex; justify-content: space-between; gap: 12px; margin-top: 10px; border-top: 1px solid var(--trait); padding-top: 10px; font-size: 14px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .pied span:last-child { margin-left: auto; white-space: nowrap; }
</style>
