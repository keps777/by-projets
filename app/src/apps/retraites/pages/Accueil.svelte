<script lang="ts">
  // Se retirer : la retraite en cours, sinon la prochaine ; les engagements encore ouverts (spec §39.1).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui, horloge } from '../../../data/temps.svelte.ts';
  import { blocDe, reste } from '../cours.ts';
  import { commencer, joursPosesAuFil, modifier, retraites } from '../depot.ts';
  import { aVenir, chronoTexte, delai, duree, dureeTexte, enCours, engagementsOuverts, heureTexte, joursSansRetraite, jourLong, titreDe } from '../logique.ts';
  import { GENRES, type Retraite } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const toutes = $derived(retraites());
  const active = $derived(enCours(toutes));
  const suivantes = $derived(aVenir(toutes, jour));
  const prochaine = $derived(active ? null : suivantes[0] ?? null);
  const autres = $derived(active ? suivantes : suivantes.slice(1));
  const ouverts = $derived(engagementsOuverts(toutes));
  const posee = $derived(joursSansRetraite(joursPosesAuFil(), toutes, jour)[0]);

  const resume = (r: Retraite) => [heureTexte(r.heure), dureeTexte(duree(r.blocs)), r.lieu].filter(Boolean).join(' · ');
  const preparer = () => routeur.aller('/retraites/preparer');
  const tenir = (retraiteId: string, id: string) => {
    const r = toutes.find((x) => x.id === retraiteId);
    if (r) modifier(retraiteId, { engagements: r.engagements.map((e) => (e.id === id ? { ...e, fait: true } : e)) });
  };

  const action = $derived.by(() => {
    if (active) return { label: 'Revenir à ma retraite', onclick: () => routeur.aller(`/retraites/vivre/${active.id}`) };
    const p = prochaine;
    if (!p) return { label: 'Préparer une retraite', onclick: preparer };
    if (p.jour === jour) return { label: 'Commencer la retraite', onclick: () => { if (commencer(p.id)) routeur.aller(`/retraites/vivre/${p.id}`); } };
    return { label: 'Voir ma retraite', onclick: () => routeur.aller(`/retraites/fiche/${p.id}`) };
  });
  const secondaire = $derived(active || prochaine ? { label: 'Préparer une autre retraite', onclick: preparer } : null);
</script>

<Coque titre="Se retirer" surtitre={jourLong(jour)} {action} {secondaire} onglets={onglets('retraite')}>
  {#if active?.cours}
    {@const bloc = blocDe(active.cours, active.blocs)}
    {@const r = reste(active.cours, active.blocs, horloge.maintenant)}
    <p class="rubrique"><span class="point">●</span> En retraite{active.cours.depuis === null ? ' · en pause' : ''}</p>
    <p class="r-intention">{bloc.titre || GENRES[bloc.genre].nom}</p>
    <p class="discret">{r >= 0 ? `encore ${chronoTexte(r)}` : `+ ${chronoTexte(-r)}`} · {titreDe(active)}</p>
  {:else if prochaine}
    <p class="rubrique">Prochaine retraite · {delai(prochaine.jour, jour)}</p>
    <a class="suivante" href="/retraites/fiche/{prochaine.id}">
      <span class="r-intention">{titreDe(prochaine)}</span>
      <span class="discret">{jourLong(prochaine.jour)} · {resume(prochaine)}</span>
    </a>
  {:else}
    <p class="r-texte">« Venez à l’écart dans un lieu désert, et reposez-vous un peu. »</p>
    <p class="discret">Marc 6:31</p>
    <p class="discret explication">Choisis un jour, une durée, et pourquoi. Le programme est déjà prêt : change ce que tu veux.</p>
  {/if}

  {#if posee}
    <div class="r-liens"><a class="lien" href="/retraites/preparer?jour={posee}&modele=24h">Posée dans Luther Life le {jourLong(posee).toLowerCase()} : la préparer ici</a></div>
  {/if}

  {#if autres.length}
    <h2 class="rubrique r-etiq">Ensuite</h2>
    <div class="filets">
      {#each autres as r (r.id)}
        <a class="rang r-rang" href="/retraites/fiche/{r.id}"><span><b>{titreDe(r)}</b><span class="discret">{jourLong(r.jour)} · {resume(r)}</span></span><span aria-hidden="true">›</span></a>
      {/each}
    </div>
  {/if}

  {#if ouverts.length}
    <h2 class="rubrique r-etiq">Mes engagements</h2>
    <ul class="filets">
      {#each ouverts.slice(0, 5) as x (x.engagement.id)}
        <li>
          <button type="button" class="coche" aria-label="Tenu : {x.engagement.texte}" onclick={() => tenir(x.retraite.id, x.engagement.id)}><span></span></button>
          <a href="/retraites/fiche/{x.retraite.id}">{x.engagement.texte}</a>
        </li>
      {/each}
    </ul>
  {/if}
</Coque>

<style>
  .point { color: var(--rouge); }
  .suivante { display: flex; flex-direction: column; gap: 10px; text-decoration: none; color: var(--encre); }
  .r-intention + .discret { margin-top: 10px; }
  .explication { margin-top: 24px; line-height: 1.55; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; align-items: center; gap: 8px; min-height: 52px; }
  li a { flex: 1; min-width: 0; padding: 10px 0; text-decoration: none; color: var(--encre); overflow-wrap: anywhere; }
  .coche { flex: none; width: 44px; height: 44px; margin-left: -8px; background: none; border: 0; display: flex; align-items: center; justify-content: center; }
  .coche span { width: 26px; height: 26px; box-sizing: border-box; border-radius: 50%; border: 2px solid var(--gris); }
</style>
