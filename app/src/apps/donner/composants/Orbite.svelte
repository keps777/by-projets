<script lang="ts">
  import { initiale, type Geste, type Personne } from '../modele.ts';
  import { CADRE, MAX_GRANDS, placer } from '../orbite.ts';
  import Picto from './Picto.svelte';

  let { gens, grands, semaine }: { gens: Personne[]; grands: string[]; semaine: Geste[] } = $props();

  const places = $derived(placer(grands, gens.filter((p) => !grands.includes(p.id)).map((p) => p.id)));
  const de = (id: string) => gens.find((p) => p.id === id);
  const graduations = Array.from({ length: 80 }, (_, i) => {
    const a = (i * 4.5 * Math.PI) / 180, long = i % 10 === 0 ? 8 : 4;
    return `M${CADRE.cx + 165 * Math.cos(a)} ${CADRE.cy + 165 * Math.sin(a)}L${CADRE.cx + (165 + long) * Math.cos(a)} ${CADRE.cy + (165 + long) * Math.sin(a)}`;
  }).join('');
  const pc = (v: number, total: number) => `${(v / total) * 100}%`;
</script>

<div class="orbite">
  <svg viewBox="0 0 392 352" aria-hidden="true">
    <circle cx="196" cy="172" r="86" class="cercle" />
    <circle cx="196" cy="172" r="142" class="cercle" />
    <path d={graduations} class="cercle" />
    {#each places.filter((p) => p.grand) as p (p.id)}<path d={`M196 172L${p.x} ${p.y}`} class="rayon" />{/each}
  </svg>
  <div class="centre">
    <span class="nombre">{grands.length}</span>
    <span class="mot">à bénir</span>
  </div>
  {#each places as p, i (p.id)}
    {@const qui = de(p.id)}
    {@const geste = semaine.find((g) => g.pour === p.id)}
    {#if qui}
      <a class="qui" class:grand={p.grand} href={`/donner/personne/${p.id}`} aria-label={qui.prenom} style:left={pc(p.x, CADRE.l)} style:top={pc(p.y, CADRE.h)}>
        <span class="rond">
          {initiale(qui.prenom)}
          {#if p.grand && i === 0}<span class="ici"></span>{/if}
          {#if p.grand && geste}<span class="badge"><Picto nom={geste.quoi} taille={16} trait={1.9} /></span>{/if}
        </span>
        {#if p.grand}<span class="nom">{qui.prenom}</span>{/if}
      </a>
    {/if}
  {/each}
</div>
{#if grands.length > MAX_GRANDS}<p class="discret">Et {grands.length - MAX_GRANDS} de plus, dans la liste ci-dessous.</p>{/if}

<style>
  .orbite { position: relative; width: 100%; max-width: 392px; aspect-ratio: 392 / 352; margin: -6px auto 0; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .cercle { fill: none; stroke: var(--trait); stroke-width: 1; }
  .rayon { stroke: var(--gris); stroke-width: 1.2; }
  .centre { position: absolute; left: 50%; top: 48.9%; width: 116px; height: 116px; transform: translate(-50%, -50%); border-radius: 50%; background: var(--encre); color: var(--papier); display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .nombre { font-family: var(--serif); font-size: 50px; font-weight: 500; line-height: 0.95; }
  .mot { font-size: 13px; font-weight: 600; }
  .qui { position: absolute; width: 44px; height: 44px; transform: translate(-50%, -50%); text-decoration: none; color: var(--encre); }
  .grand { width: 56px; height: 56px; }
  .rond { position: absolute; left: 4px; top: 4px; width: 36px; height: 36px; box-sizing: border-box; border-radius: 50%; border: 1px solid var(--trait); background: var(--papier); color: var(--gris); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 16px; font-weight: 500; }
  .grand .rond { left: 0; top: 0; width: 56px; height: 56px; border: 2px solid var(--encre); background: var(--cadre); color: var(--encre); font-size: 24px; }
  .ici { position: absolute; right: -4px; top: -4px; width: 16px; height: 16px; box-sizing: border-box; border-radius: 50%; background: var(--rouge); border: 3px solid var(--papier); }
  .badge { position: absolute; right: -10px; bottom: -8px; width: 28px; height: 28px; border-radius: 50%; background: var(--encre); color: var(--papier); display: flex; align-items: center; justify-content: center; }
  .nom { position: absolute; top: 60px; left: -16px; width: 88px; text-align: center; font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
