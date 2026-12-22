<script lang="ts">
  // « Autour de ma table » : les amis suivis et les projets.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Verrou from '../composants/Verrou.svelte';
  import { onglets } from '../onglets.ts';
  import { BASE, ecran } from '../etat.svelte.ts';
  import { amis, ecrireProjet, projets } from '../depot.ts';
  import { moisEnLettres, prochaineRencontre, quand } from '../logique.ts';
  import { point } from '../geo.ts';
  import type { ProjetFiche } from '../modele.ts';

  const jour = $derived(aujourdhui());
  const tous = $derived(amis());
  const assis = $derived(tous.slice(0, 6));
  const prochain = $derived(prochaineRencontre(tous, jour));
  const angle = (i: number) => (i * 360) / Math.max(1, assis.length);
  const x = (v: number) => `${(v / 392) * 100}%`;
  const y = (v: number) => `${(v / 382) * 100}%`;

  function plusUne(p: ProjetFiche): void {
    const { id, ...v } = p;
    ecrireProjet({ ...v, fait: Math.min(v.total ?? v.fait, v.fait + 1) }, id);
  }
</script>

<Coque titre="Autour de ma table" surtitre="Projets" onglets={onglets('projets')}
  secondaire={{ label: '+ Un ami', onclick: () => { ecran.feuille = { type: 'ami' }; } }}
  action={{ label: 'Nouveau projet', onclick: () => { ecran.feuille = { type: 'projet' }; } }}>
  <Verrou />

  <div class="dessin">
    <svg viewBox="0 0 392 382" aria-hidden="true">
      <circle cx="196" cy="200" r="102" fill="var(--carte-papier)" stroke="var(--gris)" stroke-width="1.5" />
      <circle cx="196" cy="200" r="92" fill="none" stroke="var(--trait)" />
      {#each assis as a, i (a.id)}
        {@const p = point(196, 200, 72, angle(i))}
        <g transform={`translate(${p[0]} ${p[1]})`} fill="none" stroke="var(--encre)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M-8-6H8L6 15H-6zM-7 3H7M-3-20q3 3 0 6t0 5M3-20q3 3 0 6t0 5" /></g>
      {/each}
      <circle cx="196" cy="200" r="36" fill="var(--papier)" stroke="var(--trait)" />
      <text x="196" y="202" text-anchor="middle" font-size="30" style="font-family: var(--serif)">{tous.length}</text>
      <text x="196" y="220" text-anchor="middle" font-size="11" style="fill: var(--gris)">{tous.length > 1 ? 'amis' : 'ami'}</text>
    </svg>
    {#each assis as a, i (a.id)}
      {@const p = point(196, 200, 150, angle(i))}
      <a class="pose siege" class:prochain={a.id === prochain?.id} style:left={x(p[0])} style:top={y(p[1])} href={`${BASE}/ami/${a.id}`}>
        <span class="rond">{ecran.initiale(a)}</span>
        <b>{ecran.nom(a)}</b>
        <span class="petit">{a.jour && a.jour >= jour ? quand(a.jour, jour) : ecran.texte(a.pas)}</span>
      </a>
    {/each}
  </div>

  {#if !tous.length}<p class="centre discret">Ta table est libre. Ajoute un ami : un prénom suffit.</p>{/if}
  {#if tous.length > 6}
    <p class="rubrique">Aussi à ta table</p>
    <div class="filets autres">{#each tous.slice(6) as a (a.id)}<a class="rang" href={`${BASE}/ami/${a.id}`}>{ecran.nom(a)}<span aria-hidden="true">›</span></a>{/each}</div>
  {/if}

  <div class="pile">
    {#each projets() as p, i (p.id)}
      <div class="carte ligne">
        <span class="pastille">{i + 1}</span>
        <button type="button" class="corps grand" onclick={() => { ecran.feuille = { type: 'projet', projet: p }; }}>
          <b>{ecran.texte(p.titre)}</b>
          <span class="petit">{[ecran.texte(p.detail), p.echeance ? moisEnLettres(p.echeance) : ''].filter(Boolean).join(' · ')}</span>
        </button>
        {#if p.total}
          <button type="button" class="puce" aria-label={`Une étape de plus : ${ecran.texte(p.titre)}`} disabled={p.fait >= p.total} onclick={() => plusUne(p)}>{p.fait} / {p.total}</button>
        {/if}
      </div>
    {:else}
      <p class="centre discret">Aucun projet. Par exemple : lire un Évangile avec un ami, ou inviter à un repas.</p>
    {/each}
  </div>
</Coque>

<style>
  .siege { width: 88px; display: flex; flex-direction: column; align-items: center; text-decoration: none; line-height: 1.25; }
  .siege b, .siege .petit { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .siege b { font-size: 13px; }
  .rond { position: relative; width: 56px; height: 56px; box-sizing: border-box; border-radius: 28px; background: var(--cadre); border: 1px solid var(--gris); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 24px; margin-bottom: 3px; }
  .prochain .rond { background: var(--encre); color: var(--papier); border-color: var(--encre); }
  .prochain .rond::after { content: ''; position: absolute; right: -2px; top: -2px; width: 12px; height: 12px; border-radius: 6px; background: var(--rouge); border: 2px solid var(--papier); }
  .corps { display: flex; flex-direction: column; gap: 2px; background: none; border: 0; padding: 0; text-align: left; color: var(--encre); font: inherit; min-height: 44px; justify-content: center; cursor: pointer; }
  .puce { flex: none; min-height: 44px; border-radius: 22px; font-weight: 600; white-space: nowrap; cursor: pointer; }
  .puce:disabled { opacity: 0.6; }
  .pile { margin-top: 8px; }
  .autres a { color: var(--encre); text-decoration: none; }
</style>
