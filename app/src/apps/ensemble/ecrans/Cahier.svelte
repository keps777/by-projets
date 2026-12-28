<script lang="ts">
  // Le cahier : la dernière page en grand, les autres en lignes.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { pages, personnes, sujets } from '../magasin.svelte.ts';
  import { filtrer, FILTRES, numeroter, type Filtre } from '../cahier.ts';
  import { jourBref } from '../projets.ts';
  import { lettreSujet, pluriel } from '../logique.ts';
  import { GENRES, type Genre } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const an = $derived(aujourdhui().slice(0, 4));
  const toutes = $derived(numeroter(pages()));
  const filtre = $derived<Filtre>(FILTRES.find((f) => f.id === routeur.params.get('filtre'))?.id ?? 'tout');
  const vues = $derived(filtrer(toutes, filtre));
  const une = $derived(vues[0]);
  const sujetDe = (id?: string) => sujets().find((s) => s.id === id);
  const lettre = (id: string | undefined, texte: string) => { const s = sujetDe(id); return lettreSujet(s?.texte ?? texte, personnes().find((p) => p.id === s?.pour[0])?.nom); };
  const lu = (g: Genre) => GENRES.find((x) => x.id === g)!.lu;
</script>

<Coque titre="Ton cahier" surtitre={`${pluriel(toutes.filter((p) => p.jour.startsWith(an)).length, 'page')} en ${an}`}
  action={{ label: 'Écrire', onclick: () => routeur.aller('/ensemble/ecrire') }} onglets={onglets('cahier')}>
  <div class="puces filtres">{#each FILTRES as f (f.id)}<button type="button" class="puce" aria-pressed={filtre === f.id} onclick={() => routeur.definir('filtre', f.id === 'tout' ? null : f.id)}>{f.nom}</button>{/each}</div>
  {#if une}
    <div class="paquet">
      <a class="une" href="/ensemble/ecrire/{une.id}">
        <span class="tete"><b>{lu(une.genre)}</b><span>{jourBref(une.jour)}</span></span>
        <span class="texte sf">{une.texte}</span>
        {#if sujetDe(une.sujet)}<span class="pour"><i aria-hidden="true">{lettre(une.sujet, une.texte)}</i>{sujetDe(une.sujet)?.texte}</span>{/if}
      </a>
    </div>
    <div class="pile">
      {#each vues.slice(1) as p (p.id)}
        <a class="carte rangee" href="/ensemble/ecrire/{p.id}">
          <span class="pastille" aria-hidden="true">{lettre(p.sujet, p.texte)}</span>
          <span class="corps"><strong class="sf">{p.texte}</strong><span class="petit">{lu(p.genre)} · {jourBref(p.jour)}</span></span>
        </a>
      {/each}
    </div>
  {:else}
    <p class="vide sf centre">{toutes.length ? 'Aucune page de ce genre.' : 'La première page t’attend. Après une prière, note ce que vous avez reçu.'}</p>
  {/if}
</Coque>

<style>
  .filtres { flex: none; }
  .paquet { position: relative; flex: none; margin: 34px 0 16px; }
  .paquet::before, .paquet::after { content: ''; position: absolute; left: 14px; right: 14px; height: 40px; top: -9px; border-radius: 14px; background: var(--moyen); }
  .paquet::before { left: 30px; right: 30px; top: -18px; background: var(--trait); }
  .une { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 18px; min-height: 260px; box-sizing: border-box; padding: 20px 22px; border-radius: 16px; background: var(--encre); color: var(--papier); text-decoration: none; }
  .tete { display: flex; justify-content: space-between; font-size: 11px; letter-spacing: 0.09em; text-transform: uppercase; }
  .texte { flex: 1; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 6; line-clamp: 6; overflow: hidden; overflow-wrap: anywhere; font-size: 27px; line-height: 1.3; align-content: center; }
  .pour { display: flex; align-items: center; gap: 10px; padding-top: 14px; border-top: 1px solid var(--moyen); font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
  .pour i { width: 30px; height: 30px; flex: none; border-radius: 15px; display: flex; align-items: center; justify-content: center; background: var(--papier); color: var(--encre); font-style: normal; font-size: 13px; }
  .corps strong { font-weight: 500; font-size: 17px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; }
  .vide { margin-top: 60px; font-size: 22px; color: var(--gris); }
</style>
