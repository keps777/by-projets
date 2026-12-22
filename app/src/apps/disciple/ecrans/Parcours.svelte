<script lang="ts">
  // La multiplication : combien sont accompagnés, par moi et par les miens (spec §32).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Rang from '../composants/Rang.svelte';
  import Trait from '../composants/Trait.svelte';
  import type { Donnees } from '../modele.ts';
  import { multiplication } from '../graphes.ts';
  import { enfantsDe } from '../lignee.ts';
  import { moisDepuis } from '../dates.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  const annee = $derived(auj.slice(0, 4));
  const n = $derived(donnees.disciples.length);
  const mois = $derived(multiplication(donnees.disciples, auj));
  // Une pastille par personne ; au-delà de la place, chaque pastille en vaut plusieurs.
  const unite = $derived(Math.max(1, Math.ceil(n / 8)));
  const forment = $derived(enfantsDe(donnees.disciples, null).filter((d) => enfantsDe(donnees.disciples, d.id).length));
  const depuis = $derived(donnees.disciples.filter((d) => d.parent && forment.some((f) => f.id === d.parent)).map((d) => d.depuis).sort()[0]);
  const faites = $derived(donnees.rencontres.filter((r) => r.faite && r.jour.startsWith(annee)).length);
  const noms = $derived(forment.length <= 2 ? forment.map((d) => d.prenom).join(' et ') : `${forment[0].prenom}, ${forment[1].prenom} et ${forment.length - 2} autre${forment.length > 3 ? 's' : ''}`);
  const x = (i: number) => 16 + i * 32.7;
  const y = (k: number) => 353 - k * 29;
</script>

<Coque titre="La multiplication" surtitre={annee} action={{ label: 'Voir la lignée', onclick: () => routeur.aller('/disciple/lignee') }} onglets={onglets('parcours')}>
  <div class="fd">
    <svg viewBox="0 0 392 430" role="img" aria-label={`${n} personnes accompagnées`}>
      <text class="t" x="0" y="108" font-size="128" fill="var(--encre)">{n}</text>
      {#each [n > 1 ? 'personnes' : 'personne', n > 1 ? 'accompagnées' : 'accompagnée'] as mot, i (mot)}
        <text class="t" x={16 + String(n).length * 68} y={72 + i * 28} font-size="22" fill="var(--encre)">{mot}</text>
      {/each}
      {#each mois as m, i (i)}
        {@const miens = m ? Math.ceil(m.miens / unite) : 0}
        {@const tous = m ? Math.ceil((m.miens + m.leurs) / unite) : 0}
        {#if tous > 1}<path d={`M${x(i)} ${y(0)}V${y(tous - 1)}`} stroke="var(--trait)" stroke-width="2" />{/if}
        {#each Array.from({ length: tous }, (_, k) => k) as k (k)}
          {#if k < miens}<circle cx={x(i)} cy={y(k)} r="13" fill="var(--encre)" />{:else}<circle cx={x(i)} cy={y(k)} r="12" fill="var(--papier)" stroke="var(--encre)" stroke-width="2" />{/if}
        {/each}
        {#if m && !tous}<circle cx={x(i)} cy={y(0)} r="3" fill="var(--trait)" />{/if}
        <text x={x(i)} y="390" text-anchor="middle" font-size="12" font-weight="600" fill={i === Number(auj.slice(5, 7)) - 1 ? 'var(--rouge)' : 'var(--gris)'}>{'JFMAMJJASOND'[i]}</text>
      {/each}
      <circle cx="8" cy="418" r="7" fill="var(--encre)" />
      <text x="22" y="423" font-size="13" fill="var(--gris)">Les miens</text>
      <circle cx="118" cy="418" r="6" fill="var(--papier)" stroke="var(--encre)" stroke-width="2" />
      <text x="132" y="423" font-size="13" fill="var(--gris)">Les leurs</text>
      {#if unite > 1}<text x="392" y="423" text-anchor="end" font-size="13" fill="var(--gris)">1 rond = {unite}</text>{/if}
    </svg>
    <ul>
      <li>
        <Rang titre={forment.length ? `${noms} ${forment.length > 1 ? 'forment' : 'forme'}` : 'Personne ne forme encore'} sous={depuis ? `Depuis ${moisDepuis(depuis, auj)}` : 'La deuxième génération'} valeur={String(forment.length)} href="/disciple/lignee">
          {#snippet pastille()}<Trait nom="lignee" />{/snippet}
        </Rang>
      </li>
      <li>
        <Rang titre="Rencontres" sous="Depuis janvier" valeur={String(faites)} href="/disciple/cahier">
          {#snippet pastille()}<Trait nom="coche" />{/snippet}
        </Rang>
      </li>
    </ul>
    <p class="centre"><a class="lien" href="/disciple/lecons">Mes leçons</a></p>
  </div>
</Coque>

<style>
  p { margin: 0; }
  .centre .lien { min-height: 44px; display: inline-flex; align-items: center; }
</style>
