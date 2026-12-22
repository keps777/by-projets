<script lang="ts">
  // La fenêtre de nuit et la bougie de la prière.
  const ETOILES = [[82, 74], [112, 52], [128, 118], [96, 130], [150, 90], [246, 64], [276, 122], [300, 84], [232, 110], [66, 110], [208, 34], [160, 40]];
  const AUREOLE = Array.from({ length: 44 }, (_, i) => [196 + Math.cos(i / 7) * (48 + (i % 2) * 18), 180 + Math.sin(i / 7) * (48 + (i % 2) * 18)]);
</script>

<svg viewBox="0 0 392 350" aria-hidden="true">
  <path class="ciel" d="M46 320V160a150 150 0 0 1 300 0v160z" />
  {#each ETOILES as [x, y], i (i)}<circle class="astre" cx={x} cy={y} r={0.8 + (i % 3) * 0.3} />{/each}
  {#each AUREOLE as [x, y], i (i)}<circle class="astre" cx={x} cy={y} r="1" />{/each}
  <path class="lune" d="M268 66a20 20 0 1 0 18 30a16 16 0 0 1-18-30z" />
  <path class="toits" d="M52 318v-62l30-26 28 22 24-30 40 34v62zM214 318v-58l36-34 34 30 22-20 34 30v52z" />
  <path class="astre" d="M82 262h9v10h-9zM132 270h9v10h-9zM250 252h9v10h-9zM312 268h9v10h-9z" />
  <path class="barre" d="M196 12v308M46 206h80M266 206h80" />
  <path class="cadre" d="M46 320V160a150 150 0 0 1 300 0v160" />
  <rect class="appui" x="30" y="320" width="332" height="14" rx="4" />
  <rect class="cire" x="174" y="236" width="44" height="78" rx="6" />
  <rect class="plein" x="150" y="311" width="92" height="10" rx="5" />
  <path class="plein" d="M196 136c14 22 28 34 28 52a28 28 0 0 1-56 0c0-18 14-30 28-52z" />
  <path class="coeur" d="M196 172c6 9 12 15 12 23a12 12 0 0 1-24 0c0-8 6-14 12-23z" />
  <path class="meche" d="M196 214v24" />
</svg>

<style>
  svg { display: block; width: 100%; max-height: 44dvh; }
  .ciel { fill: var(--carte-papier); }
  .astre { fill: var(--gris); }
  .lune, .plein { fill: var(--encre); }
  .toits { fill: var(--cadre); stroke: var(--gris); stroke-width: 1; }
  .barre { stroke: var(--trait); stroke-width: 3; fill: none; }
  .cadre { fill: none; stroke: #6e6e72; stroke-width: 7; }
  .appui { fill: #6e6e72; }
  .cire { fill: #a5a5a8; }
  .coeur { fill: var(--papier); }
  .meche { stroke: var(--gris); stroke-width: 3; }
</style>
