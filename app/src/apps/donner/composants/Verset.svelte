<script lang="ts">
  // Louis Segond 1910.
  const VERSETS = {
    joie: ['Que chacun donne comme il l’a résolu en son cœur, sans tristesse ni contrainte ; car Dieu aime celui qui donne avec joie.', '2 Corinthiens 9:7'],
    enseigne: ['Que celui à qui l’on enseigne la parole fasse part de tous ses biens à celui qui l’enseigne.', 'Galates 6:6']
  } as const;
  let { lequel }: { lequel: keyof typeof VERSETS } = $props();
</script>

<figure class="dn-verset">
  <blockquote>«&nbsp;{VERSETS[lequel][0]}&nbsp;»</blockquote>
  <figcaption>{VERSETS[lequel][1]} · LSG 1910</figcaption>
</figure>
