<script lang="ts">
  // Mon cahier : la dernière page ouverte comme un carnet, les autres en liste, la recherche (spec §21).
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import Entree from './Entree.svelte';
  import { onglets } from './onglets.ts';
  import { rencontres } from './etat.svelte.ts';
  import { chercher } from './suite.ts';
  import { nbPoints, refBloc, titreRefs, trier, type Rencontre } from './modele.ts';
  import { jourLong, mois as nomMois, moisLong } from './dates.ts';
  import { dureeLisible, heuresLisibles } from './vue.ts';

  let q = $state(routeur.params.get('q') ?? '');
  const tout = $derived(rencontres());
  const trouvees = $derived(chercher(tout, q));
  // Sans recherche, la plus récente s'ouvre en grand.
  const ouverte = $derived(q.trim() ? undefined : trouvees[0]);
  const groupes = $derived.by(() => {
    const m = new Map<string, Rencontre[]>();
    for (const r of ouverte ? trouvees.slice(1) : trouvees) { const k = moisLong(r.jour); m.set(k, [...(m.get(k) ?? []), r]); }
    return [...m];
  });
  const repere = $derived(chercher(tout, '')[0]?.jour ?? aujourdhui());
  const duMois = $derived(tout.filter((r) => r.jour.slice(0, 7) === repere.slice(0, 7)).length);
  // L'extrait montre le point qui répond à la recherche.
  const extrait = (r: Rencontre) => {
    const points = r.blocs.flatMap((b) => b.points.map((p) => p.t));
    const mot = q.trim().toLowerCase();
    return (mot && points.find((t) => t.toLowerCase().includes(mot))) || (r.blocs[0]?.cite ? `« ${r.blocs[0].cite} »` : points[0] || r.libre || r.priere || '');
  };
  const passages = $derived(ouverte ? trier(ouverte.blocs) : []);
  const chercherMot = (v: string) => { q = v; routeur.definir('q', v || null); };
</script>

<Coque titre="Mon cahier" surtitre={tout.length ? `${nomMois(repere)} · ${duMois} rencontre${duMois > 1 ? 's' : ''}` : 'Mes rencontres'} onglets={onglets('cahier')}
  secondaire={{ label: 'Coller une méditation', onclick: () => routeur.aller('/rdqd/coller') }}>
  <span class="rdqd-cote" hidden></span>
  {#if tout.length}
    <label class="recherche">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M16 16l5 5" /></svg>
      <input type="search" aria-label="Chercher dans le cahier" placeholder="Un mot, un verset, une date" value={q} oninput={(e) => chercherMot(e.currentTarget.value)} />
    </label>

    {#if ouverte}
      <div class="carnet">
        <span class="dessous un"></span><span class="dessous deux"></span>
        <a class="page feuille" href={`/rdqd/page/${ouverte.id}`}>
          <span class="marge" aria-hidden="true"></span><span class="trous" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="jour">{jourLong(ouverte.jour)}</span>
          <span class="heures">{heuresLisibles(ouverte)}</span>
          <span class="filet"></span>
          {#if passages[0]}
            <span class="ref">{refBloc(passages[0])}</span>
            {#if passages[0].cite}<span class="cite">« {passages[0].cite} »</span>{/if}
            {#each passages[0].points.slice(0, 3) as p, i (p.id)}<span class="point"><b>{i + 1}</b><span>{p.t}</span></span>{/each}
          {:else}
            <span class="cite libre">{ouverte.libre || ouverte.priere || 'Page libre'}</span>
          {/if}
          {#if passages.length > 1}<span class="puis">puis {passages.slice(1).map(refBloc).join(', ')} ›</span>{/if}
        </a>
      </div>
    {/if}

    {#each groupes as [nom, liste], g (nom)}
      {#if g > 0 || !ouverte || nom !== moisLong(ouverte.jour)}<h2>{nom}</h2>{/if}
      <div class="liste">
        {#each liste as r (r.id)}
          <Entree href={`/rdqd/page/${r.id}`} jour={r.jour} titre={titreRefs(r.blocs) || 'Page libre'}
            sous={extrait(r) || `${nbPoints(r.blocs)} point${nbPoints(r.blocs) > 1 ? 's' : ''}`} droite={r.secondes ? dureeLisible(r.secondes) : ''} />
        {/each}
      </div>
    {:else}
      {#if !ouverte}<p class="discret vide">Rien avec « {q} ».</p>{/if}
    {/each}
  {:else}
    <div class="carnet">
      <span class="dessous un"></span><span class="dessous deux"></span>
      <div class="feuille blanche">
        <span class="marge" aria-hidden="true"></span><span class="trous" aria-hidden="true"><i></i><i></i><i></i></span>
        <p class="jour">Ton cahier est vide.</p>
        <p class="cite">Chaque rencontre terminée s’y range toute seule.</p>
        <p class="cite">Tu as déjà des méditations écrites ailleurs ? Colle-les ici.</p>
      </div>
    </div>
  {/if}
</Coque>

<style>
  .recherche { display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 0 16px; border-radius: 23px; background: var(--carte-papier); border: 1px solid var(--trait); color: var(--gris); margin-bottom: 20px; }
  input { flex: 1; min-width: 0; min-height: 44px; background: none; border: 0; padding: 0; font-size: 16px; color: var(--encre); -webkit-appearance: none; appearance: none; }
  input::placeholder { color: var(--gris); }
  .carnet { position: relative; padding-top: 24px; margin-bottom: 16px; }
  .dessous { position: absolute; height: 60px; border-radius: 14px; }
  .dessous.un { left: 28px; right: 28px; top: 0; background: var(--cadre); border: 1px solid var(--trait); box-sizing: border-box; }
  .dessous.deux { left: 14px; right: 14px; top: 12px; background: var(--moyen); }
  .feuille { position: relative; display: flex; flex-direction: column; box-sizing: border-box; min-height: 260px; padding: 22px 24px 20px 46px; border-radius: 16px; border-bottom: 5px solid var(--moyen); background: var(--page); color: var(--page-encre); text-decoration: none; }
  .marge { position: absolute; left: 28px; top: 0; bottom: 0; width: 1px; background: var(--moyen); }
  .trous { position: absolute; left: 10px; top: 34px; bottom: 30px; display: flex; flex-direction: column; justify-content: space-between; }
  .trous i { width: 9px; height: 9px; border-radius: 5px; background: var(--page-encre); }
  .jour { font-family: var(--serif); font-size: 29px; line-height: 1.1; }
  .heures { font-size: 13px; font-weight: 600; color: var(--page-doux); margin-top: 6px; }
  .filet { height: 1px; background: var(--moyen); margin: 14px 0 12px; }
  .ref { font-family: var(--serif); font-size: 21px; }
  .cite { font-family: var(--serif); font-size: 15px; line-height: 1.4; margin-top: 4px; color: var(--page-doux); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .cite.libre { -webkit-line-clamp: 6; line-clamp: 6; }
  .blanche .cite { -webkit-line-clamp: 4; line-clamp: 4; font-size: 17px; margin-top: 14px; }
  .point { display: flex; gap: 10px; margin-top: 7px; font-size: 14px; line-height: 1.4; }
  .point b { flex: none; color: var(--page-doux); }
  .point span { min-width: 0; overflow-wrap: anywhere; }
  .puis { font-family: var(--serif); font-size: 17px; margin-top: 16px; color: var(--page-doux); }
  h2 { font-size: 22px; margin: 20px 0 10px; }
  .liste { display: flex; flex-direction: column; gap: 8px; }
  .vide { margin-top: 16px; }
</style>
