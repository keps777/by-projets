<!-- La graine qui lève : la seule touche rouge est la graine, « tu es ici ». -->
<svg viewBox="0 0 392 372" role="img" aria-label="Une graine qui lève">
  <g class="arcs">
    <path d="M126 268A70 70 0 0 1 266 268" /><path d="M84 268A112 112 0 0 1 308 268" stroke-dasharray="2 6" />
    <path d="M40 268A156 156 0 0 1 352 268" /><path d="M-4 268A200 200 0 0 1 396 268" stroke-dasharray="2 6" />
  </g>
  <path class="rayons" d="M31 235l-14-3M41 204l-13-6M56 175l-12-8M77 149l-10-10M103 128l-8-11M132 113l-6-13M163 103l-3-14M196 100V86M229 103l3-14M260 113l6-13M289 128l8-11M315 149l10-10M336 175l11-8M351 204l13-6M361 235l14-3" />
  <path d="M6 268H386" class="sol" />
  <g class="terre">
    <path d="M16 282H376" stroke-dasharray="3 9" /><path d="M40 295H352" stroke-dasharray="4 11" /><path d="M64 308H328" stroke-dasharray="5 13" />
    <path d="M88 321H304" stroke-dasharray="6 15" /><path d="M112 334H280" stroke-dasharray="7 17" />
  </g>
  <path class="racines" d="M196 318q-11 7-22 18M196 318q-3 11-6 27M196 318q10 7 20 16M196 318q15 10 30 24M196 318q-18 11-36 26" />
  <path class="tige" d="M196 302C192 248 208 198 196 140" />
  <path class="feuille" d="M199 214Q249 221 271 175Q221 169 199 214ZM201 188Q181 148 137 154Q157 194 201 188Z" />
  <path class="pousse" d="M196 140Q221 128 218 99Q192 112 196 140ZM196 140Q198 117 176 108Q174 131 196 140Z" />
  <ellipse cx="196" cy="310" rx="17" ry="12" class="graine" />
</svg>

<style>
  svg { display: block; width: 100%; max-height: 44vh; }
  path { fill: none; stroke-linecap: round; }
  .arcs, .terre { stroke: var(--trait); }
  .rayons, .racines { stroke: var(--gris); stroke-width: 1.2; }
  .sol { stroke: var(--encre); stroke-width: 1.4; }
  .tige { stroke: var(--encre); stroke-width: 3; }
  .feuille { stroke: var(--encre); stroke-width: 1.4; }
  .pousse { stroke: var(--encre); fill: var(--encre); }
  .graine { fill: var(--rouge); }
</style>
