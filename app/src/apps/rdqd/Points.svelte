<script lang="ts">
  // Les points d'un passage : numérotés tout seuls, ancrés au verset ; la plage s'agrandit verset par verset (spec §21).
  import { chargerLivre } from '../../data/actions/bible.ts';
  import { ajuste } from './ajuste.ts';
  import { enCours } from './etat.svelte.ts';
  import { GENRES, changerPoint, fixerPlage, nomGenre, peutEtendre, type Bloc, type Brouillon, type Genre } from './modele.ts';

  let { b, bloc }: { b: Brouillon; bloc: Bloc } = $props();

  let versets = $state<string[]>([]);
  $effect(() => {
    const { l, c } = bloc, v = b.version;
    void chargerLivre(v, l).then((t) => { versets = t[c - 1] ?? []; }).catch(() => {});
  });

  const plage = $derived(peutEtendre(b.blocs, bloc));
  const saisie = $derived(b.saisie.bloc === bloc.id ? b.saisie : { bloc: bloc.id, texte: '', genre: 'point' as Genre });
  const invite = $derived(GENRES.find((g) => g.id === saisie.genre)!.invite);
  let champ = $state<HTMLTextAreaElement>();
  let premier = true;
  $effect(() => { if (premier && champ) { premier = false; if (!bloc.points.length) champ.focus({ preventScroll: true }); } });

  const etendre = (de: number, a: number) => enCours.changer({ blocs: fixerPlage(b.blocs, bloc.id, de, a, versets) });
  const ecrire = (texte: string) => enCours.changer({ saisie: { bloc: bloc.id, texte, genre: saisie.genre } });
  const genre = (g: Genre) => enCours.changer({ saisie: { bloc: bloc.id, texte: saisie.texte, genre: g } });
  const suivant = (g: Genre): Genre => GENRES[(GENRES.findIndex((x) => x.id === g) + 1) % GENRES.length].id;
  function ajouter() { enCours.poserSaisie(); champ?.focus(); }
</script>

<div class="cite ecriture">
  {#if versets.length}{#each versets.slice(bloc.de - 1, bloc.a) as t, i (i)}<sup>{bloc.de + i}</sup>{t}{' '}{/each}{:else}« {bloc.cite} »{/if}
</div>
<div class="plage">
  {#if plage.avant}<button type="button" class="puce" onclick={() => etendre(bloc.de - 1, bloc.a)}>+ verset {bloc.de - 1}</button>{/if}
  {#if plage.apres}<button type="button" class="puce" onclick={() => etendre(bloc.de, bloc.a + 1)}>+ verset {bloc.a + 1}</button>{/if}
  {#if plage.reduire}<button type="button" class="puce" onclick={() => etendre(bloc.de, bloc.a - 1)}>− verset {bloc.a}</button>{/if}
</div>

<ol class="points">
  {#each bloc.points as p, i (p.id)}
    <li>
      <span class="num">{i + 1}.</span>
      <div class="corps">
        <textarea class="texte" rows="1" aria-label={`Point ${i + 1}`} value={p.t} use:ajuste={p.t} oninput={(e) => enCours.changer({ blocs: changerPoint(b.blocs, p.id, { t: e.currentTarget.value }) })}></textarea>
        <div class="outils">
          <button type="button" aria-label={`Type du point ${i + 1} : ${nomGenre(p.g)}`} onclick={() => enCours.changer({ blocs: changerPoint(b.blocs, p.id, { g: suivant(p.g) }) })}>{nomGenre(p.g)}</button>
          <button type="button" class="etoile" aria-label="Point clé" aria-pressed={p.cle} onclick={() => enCours.changer({ blocs: changerPoint(b.blocs, p.id, { cle: !p.cle }) })}>{p.cle ? '★' : '☆'}</button>
        </div>
      </div>
    </li>
  {/each}
  <li class="neuf">
    <span class="num">{bloc.points.length + 1}.</span>
    <div class="corps">
      <textarea class="texte" rows="2" bind:this={champ} aria-label="Nouveau point" placeholder={invite} enterkeyhint="enter" value={saisie.texte} use:ajuste={saisie.texte}
        oninput={(e) => ecrire(e.currentTarget.value)} onkeydown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ajouter(); } }}></textarea>
    </div>
  </li>
</ol>
<div class="genres" role="group" aria-label="Type du nouveau point">
  {#each GENRES as g (g.id)}<button type="button" class="puce" aria-pressed={saisie.genre === g.id} onclick={() => genre(g.id)}>{g.nom}</button>{/each}
</div>
<button type="button" class="ajouter" disabled={!saisie.texte.trim()} onclick={ajouter}>Ajouter le point {bloc.points.length + 1}</button>
{#if bloc.points.length}<p class="discret aide">Pour retirer un point, efface son texte.</p>{/if}

<style>
  .cite { max-height: 30dvh; overflow-y: auto; margin-bottom: 8px; }
  sup { font-family: var(--sans); font-size: 11px; font-weight: 600; color: var(--gris); margin-right: 5px; }
  .plage { display: flex; flex-wrap: wrap; gap: 8px; padding-bottom: 14px; border-bottom: 1px solid var(--encre); }
  .plage .puce, .genres .puce { min-height: 44px; }
  .points { list-style: none; margin: 0; padding: 0; }
  li { display: flex; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--trait); }
  .num { flex: none; min-width: 20px; padding-top: 5px; color: var(--gris); font-size: 15px; }
  .corps { flex: 1; min-width: 0; }
  .texte { display: block; width: 100%; box-sizing: border-box; border: 0; background: none; resize: none; overflow: hidden; padding: 4px 0; font-family: var(--sans); font-size: 17px; line-height: 1.45; color: var(--encre); border-radius: 0; }
  .neuf .texte { min-height: 56px; }
  .texte::placeholder { color: var(--gris); }
  .outils { display: flex; justify-content: flex-end; align-items: center; gap: 4px; margin: -2px -8px -8px 0; }
  .outils button { min-height: 44px; min-width: 44px; padding: 0 8px; background: none; border: 0; font-size: 12px; color: var(--gris); }
  .outils .etoile { font-size: 20px; }
  .outils .etoile[aria-pressed='true'] { color: var(--encre); }
  .genres { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 0; }
  .ajouter { width: 100%; min-height: 48px; border-radius: 14px; border: 1px solid var(--encre); background: none; color: var(--encre); font-size: 15px; font-weight: 600; }
  .ajouter:disabled { border-color: var(--trait); color: var(--gris); }
  .aide { margin-top: 10px; }
</style>
