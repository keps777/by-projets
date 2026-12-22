<script lang="ts">
  // Mes projets : des volumes sur l'étagère, puis ceux que j'ai terminés (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import VoletProjet from './VoletProjet.svelte';
  import { onglets } from './onglets.ts';
  import { projets, rencontres } from './etat.svelte.ts';
  import { suivis, type Suivi } from './vue.ts';
  import { jourMois } from './dates.ts';

  const tous = $derived(suivis(projets(), rencontres(), aujourdhui()));
  const rangs = $derived(Array.from({ length: Math.ceil(tous.enCours.length / 2) }, (_, i) => tous.enCours.slice(i * 2, i * 2 + 2)));
  let volet = $state(false);
  const pied = ({ p, a }: Suivi) => (p.suspendu ? 'en pause' : a.fin ? `fin le ${jourMois(a.fin)}` : '');
  const unite = ({ p, a }: Suivi) => (p.genre === 'theme' ? `${a.total} rencontre${a.total > 1 ? 's' : ''}` : `${a.total} chapitre${a.total > 1 ? 's' : ''}`);
</script>

<Coque titre="Mes projets" surtitre={tous.enCours.length ? `${tous.enCours.length} en cours` : 'Un livre ou un thème'} onglets={onglets('projets')} action={{ label: 'Nouveau projet', onclick: () => (volet = true) }}>
  {#each rangs as rang, r (r)}
    <div class="rayon">
      <div class="volumes">
        {#each rang as s (s.p.id)}
          <a class="volume" class:clair={s.p.genre === 'livre'} href={`/rdqd/projet/${s.p.id}`}>
            <span class="cadre">
              <span class="genre">{s.p.genre === 'livre' ? 'Un livre' : 'Un thème'}</span>
              <span class="nom">{s.p.nom}</span>
              <span class="trait"></span>
              <span class="compte">{s.a.faits}<small> / {s.a.total}</small></span>
              <span class="barre" aria-hidden="true"><i style:width={`${Math.min(100, (s.a.faits / Math.max(1, s.a.total)) * 100)}%`}></i></span>
              <span class="pied">{pied(s)}</span>
            </span>
          </a>
        {/each}
      </div>
      <div class="r-rayon"></div><div class="r-ombre"></div>
    </div>
  {:else}
    <div class="rayon">
      <div class="volumes">
        <button type="button" class="vide" onclick={() => (volet = true)}><b aria-hidden="true">+</b><span>Choisis un livre ou un thème</span></button>
      </div>
      <div class="r-rayon"></div><div class="r-ombre"></div>
    </div>
    {#if !tous.termines.length}<p class="discret">Un projet te donne un passage à méditer et une date de fin, du lundi au vendredi.</p>{/if}
  {/each}

  {#if tous.termines.length}
    <p class="rubrique intercalaire">Terminé</p>
    {#each tous.termines as s (s.p.id)}
      <a class="r-carte fini" href={`/rdqd/projet/${s.p.id}`}>
        <span class="ok" aria-hidden="true">✓</span>
        <span class="corps"><strong>{s.p.genre === 'livre' ? LIVRES[s.p.livre ?? 0].nom : s.p.nom}</strong><small>{unite(s)}{s.finiLe ? ` · terminé le ${jourMois(s.finiLe)}` : ''}</small></span>
      </a>
    {/each}
  {/if}
  <VoletProjet ouvert={volet} onfermer={() => (volet = false)} />
</Coque>

<style>
  .rayon { margin: 22px 0 8px; }
  .volumes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: end; }
  /* Le volume : couverture, tranche des pages à droite, ombre dessous. */
  .volume { position: relative; display: flex; min-height: 308px; margin: 0 10px 8px 0; box-sizing: border-box; padding: 14px 12px 14px 28px; border-radius: 6px; border: 1px solid var(--moyen); background: var(--cadre); color: var(--encre); text-decoration: none; box-shadow: 9px 8px 0 -1px var(--moyen), 11px 16px 0 -1px var(--ombre); }
  .volume::before { content: ''; position: absolute; left: 15px; top: 0; bottom: 0; width: 1px; background: var(--moyen); }
  .volume.clair { background: var(--page); color: var(--page-encre); border-color: var(--page); }
  .cadre { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; border: 1px solid var(--moyen); border-radius: 2px; padding: 12px 6px; }
  .genre { font-size: 10px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; opacity: 0.7; }
  .nom { display: flex; align-items: center; justify-content: center; min-height: 66px; margin-top: 16px; font-family: var(--serif); font-size: 26px; line-height: 1.1; overflow-wrap: anywhere; }
  .trait { width: 34px; height: 1px; background: var(--moyen); margin-top: 14px; }
  .compte { font-family: var(--serif); font-size: 50px; line-height: 1; margin-top: 20px; }
  .compte small { font-size: 21px; opacity: 0.6; }
  .barre { align-self: stretch; height: 6px; border-radius: 3px; margin: 20px 4px 0; background: var(--moyen); overflow: hidden; }
  .barre i { display: block; height: 6px; background: currentColor; }
  .volume:not(.clair) .barre { background: var(--trait); }
  .pied { font-size: 12px; font-weight: 600; margin-top: 12px; min-height: 15px; opacity: 0.75; }
  .vide { min-height: 308px; margin-bottom: 8px; border: 1px dashed var(--moyen); border-radius: 6px; background: none; color: var(--encre); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 14px; }
  .vide b { font-size: 34px; font-weight: 400; }
  .vide span { font-size: 14px; color: var(--gris); }
  .intercalaire { margin: 26px 0 10px; }
  .fini { display: flex; align-items: center; gap: 14px; padding: 14px 18px; margin-bottom: 10px; text-decoration: none; }
  .ok { flex: none; width: 40px; height: 40px; border-radius: 20px; background: var(--encre); color: var(--papier); display: flex; align-items: center; justify-content: center; font-weight: 700; }
  .corps { display: flex; flex-direction: column; min-width: 0; }
  strong { font-family: var(--serif); font-size: 21px; font-weight: 500; overflow-wrap: anywhere; }
  .corps small { font-size: 13px; color: var(--gris); }
</style>
