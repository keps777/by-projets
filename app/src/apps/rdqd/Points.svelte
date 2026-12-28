<script lang="ts">
  // Les points d'un passage : numérotés tout seuls, ancrés au verset ; la plage s'agrandit verset par verset (spec §21).
  import { chargerLivre } from '../../data/actions/bible.ts';
  import { ajuste } from './ajuste.ts';
  import TexteMarque from '../ma-bible/composants/TexteMarque.svelte';
  import { etats, marqueDe, surveiller } from '../ma-bible/surlignages.ts';
  import { enCours } from './etat.svelte.ts';
  import { GENRES, changerPoint, fixerPlage, nomGenre, peutEtendre, refBloc, type Bloc, type Brouillon, type Genre } from './modele.ts';

  let { b, bloc, fermer }: { b: Brouillon; bloc: Bloc; fermer: () => void } = $props();

  let versets = $state<string[]>([]);
  $effect(() => {
    const { l, c } = bloc, v = b.version;
    void chargerLivre(v, l).then((t) => { versets = t[c - 1] ?? []; }).catch(() => {});
  });

  const lus = $derived((surveiller(), etats()));
  const marque = (n: number) => marqueDe(lus, bloc.l, b.version, bloc.c, n);
  const plage = $derived(peutEtendre(b.blocs, bloc));
  const saisie = $derived(b.saisie.bloc === bloc.id ? b.saisie : { bloc: bloc.id, texte: '', genre: 'point' as Genre, cle: false });
  const invite = $derived(GENRES.find((g) => g.id === saisie.genre)!.invite);
  // Le point sur lequel agit la barre : celui où l'on écrit (null = le nouveau).
  let actif = $state<string | null>(null);
  const cible = $derived(bloc.points.find((p) => p.id === actif) ?? null);
  const genreActif = $derived(cible ? cible.g : saisie.genre);
  const cleActive = $derived(cible ? cible.cle : !!saisie.cle);
  let champ = $state<HTMLTextAreaElement>();
  let premier = true;
  $effect(() => { if (premier && champ) { premier = false; if (!bloc.points.length) champ.focus({ preventScroll: true }); } });

  const etendre = (de: number, a: number) => enCours.changer({ blocs: fixerPlage(b.blocs, bloc.id, de, a, versets) });
  const poser = (patch: Partial<Brouillon['saisie']>) => enCours.changer({ saisie: { ...saisie, ...patch } });
  const genre = (g: Genre) => (cible ? enCours.changer({ blocs: changerPoint(b.blocs, cible.id, { g }) }) : poser({ genre: g }));
  const etoile = () => (cible ? enCours.changer({ blocs: changerPoint(b.blocs, cible.id, { cle: !cible.cle }) }) : poser({ cle: !saisie.cle }));
  function suivant() { enCours.poserSaisie(); actif = null; champ?.focus(); }
  function ok() { enCours.poserSaisie(); fermer(); }
  // La barre ne vole pas le curseur : le clavier reste ouvert.
  const garder = (e: Event) => e.preventDefault();
</script>

<span class="rdqd-ecrire" hidden></span>
<div class="tete">
  <h1>{refBloc(bloc)}</h1>
  <div class="plage">
    {#if plage.avant}<button type="button" class="puce" onclick={() => etendre(bloc.de - 1, bloc.a)}>+ verset {bloc.de - 1}</button>{/if}
    {#if plage.apres}<button type="button" class="puce" onclick={() => etendre(bloc.de, bloc.a + 1)}>+ verset {bloc.a + 1}</button>{/if}
    {#if plage.reduire}<button type="button" class="puce" onclick={() => etendre(bloc.de, bloc.a - 1)}>− verset {bloc.a}</button>{/if}
  </div>
</div>
<div class="cite">
  {#if versets.length}{#each versets.slice(bloc.de - 1, bloc.a) as t, i (i)}{@const m = marque(bloc.de + i)}{#if bloc.a > bloc.de}<sup>{bloc.de + i}</sup>{/if}<TexteMarque texte={t} k={m.k} mots={m.mots} ailleurs={m.ailleurs} />{' '}{/each}{:else}{bloc.cite}{/if}
</div>

<ol>
  {#each bloc.points as p, i (p.id)}
    <li>
      <span class="num">{i + 1}</span>
      <div class="corps">
        {#if p.g !== 'point'}<p class="marque">{nomGenre(p.g)}</p>{/if}
        <textarea class="texte" rows="1" aria-label={`Point ${i + 1}`} value={p.t} use:ajuste={p.t} onfocus={() => (actif = p.id)} oninput={(e) => enCours.changer({ blocs: changerPoint(b.blocs, p.id, { t: e.currentTarget.value }) })}></textarea>
      </div>
      {#if p.cle}<span class="cle" aria-label="Point clé">★</span>{/if}
    </li>
  {/each}
  <li>
    <span class="num">{bloc.points.length + 1}</span>
    <div class="corps">
      <textarea class="texte" rows="2" bind:this={champ} aria-label="Nouveau point" placeholder={invite} enterkeyhint="next" value={saisie.texte} use:ajuste={saisie.texte}
        onfocus={() => (actif = null)} oninput={(e) => poser({ texte: e.currentTarget.value })} onkeydown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); suivant(); } }}></textarea>
    </div>
    {#if saisie.cle}<span class="cle" aria-hidden="true">★</span>{/if}
  </li>
</ol>
{#if saisie.texte.trim()}
  <button type="button" class="suivant" onpointerdown={garder} onclick={suivant}><span class="num">{bloc.points.length + 2}</span> Point suivant</button>
{/if}
{#if bloc.points.length}<p class="discret aide">Pour retirer un point, efface son texte.</p>{/if}

<div class="barre" role="toolbar" aria-label="Type du point">
  {#each GENRES as g (g.id)}<button type="button" class="type" aria-pressed={genreActif === g.id} onpointerdown={garder} onclick={() => genre(g.id)}>{g.nom}</button>{/each}
  <button type="button" class="type" aria-label="Point clé" aria-pressed={cleActive} onpointerdown={garder} onclick={etoile}>★</button>
  <button type="button" class="ok" onclick={ok}>OK</button>
</div>

<style>
  .tete { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 12px; margin-top: 6px; }
  h1 { font-size: 36px; }
  .plage { display: flex; flex-wrap: wrap; gap: 8px; }
  .plage .puce { min-height: 44px; font-size: 13px; font-weight: 600; }
  .cite { flex: none; max-height: 28dvh; overflow-y: auto; margin: 14px 0 16px; padding: 2px 0 2px 16px; border-left: 3px solid var(--encre); font-family: var(--serif); font-size: 18px; line-height: 1.45; color: var(--gris); }
  sup { font-family: var(--sans); font-size: 11px; font-weight: 600; margin-right: 4px; }
  ol { list-style: none; margin: 0; padding: 0; }
  li { display: flex; gap: 14px; margin-bottom: 14px; }
  .num { flex: none; width: 22px; font-family: var(--serif); font-size: 30px; line-height: 1; color: var(--moyen); }
  li .num { padding-top: 5px; }
  .corps { flex: 1; min-width: 0; }
  .texte { display: block; width: 100%; min-height: 44px; box-sizing: border-box; border: 0; background: none; resize: none; overflow: hidden; padding: 4px 0; font-family: var(--serif); font-size: 21px; line-height: 1.42; color: var(--encre); caret-color: var(--rouge); border-radius: 0; }
  .texte::placeholder { color: var(--gris); }
  .texte:focus-visible { outline: none; }
  .cle { flex: none; padding-top: 7px; font-size: 16px; }
  .marque { font-size: 12px; font-weight: 600; color: var(--gris); }
  .suivant { flex: none; display: flex; align-items: center; gap: 14px; min-height: 48px; padding: 0; background: none; border: 0; font-size: 15px; font-weight: 600; color: var(--gris); text-align: left; }
  .aide { margin-top: 6px; }
  /* La barre reste au bas de l'écran, juste au-dessus du clavier. */
  .barre { position: sticky; bottom: -24px; flex: none; z-index: 2; display: flex; align-items: center; gap: 6px; overflow-x: auto; scrollbar-width: none; margin: auto -24px -24px; padding: 12px 14px calc(var(--bas-sûr) + 14px); background: var(--carte-papier); border-top: 1px solid var(--trait); border-radius: 22px 22px 0 0; }
  .type { flex: none; min-height: 44px; padding: 0 12px; border: 0; border-radius: 22px; background: var(--cadre); font-size: 14px; font-weight: 600; color: var(--encre); }
  .type[aria-pressed='true'] { background: var(--encre); color: var(--papier); }
  .ok { flex: none; margin-left: auto; min-width: 44px; min-height: 44px; background: none; border: 0; font-size: 15px; font-weight: 700; color: var(--encre); }
</style>
