<script lang="ts">
  // La zone d'un agent : sa mission, sa dernière veille expliquée, ses épisodes vidéo, le podcast à préparer (spec §44).
  // Pour Nathan : ce qu'il reproche aujourd'hui, application par application.
  import { magasin } from '../../../data/magasin.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Coque from '../../commun/Coque.svelte';
  import { activite } from '../activite.ts';
  import { agent as lireAgent, depublier, editions, episodes, marquerLue, modifierEpisode, publier, supprimerEdition, supprimerEpisode } from '../depot.ts';
  import { lundi, rythme } from '../../winning-luther-ia/logique.ts';
  import { reglages, rendezVous, semaine } from '../../winning-luther-ia/depot.ts';
  import { vagueDans } from '../../winning-luther-ia/rendezvous.ts';
  import { adresseCourte, estIdee, etatAgent, parSection, messageNathan, prochaineVeille, reprises, texteVeille } from '../logique.ts';
  import { APPLIS } from '../../registre.ts';
  import type { Edition, Episode } from '../modele.ts';
  import { dateCourte, etatMots, ilYa, rythmeMots } from '../textes.ts';
  import Supprimer from '../composants/Supprimer.svelte';
  import Video from '../composants/Video.svelte';
  import VoletColler from '../composants/VoletColler.svelte';
  import VoletEpisode from '../composants/VoletEpisode.svelte';
  import VoletNotebook from '../composants/VoletNotebook.svelte';
  import VoletReglage from '../composants/VoletReglage.svelte';

  let { id }: { id: string } = $props();
  const jour = $derived(aujourdhui());
  const a = $derived(lireAgent(id)!);
  const eds = $derived(editions(id));
  const eps = $derived(episodes(id));
  const derniere = $derived(eds[0] ?? null);
  const etat = $derived(etatAgent(a.rythme, derniere?.jour ?? null, jour));
  const nathan = $derived(a.genre === 'rappels');
  const liste = $derived(nathan ? reprises(activite(), jour) : []);
  const texte = $derived(nathan ? messageNathan(liste.filter((r) => r.jours !== null)) : derniere ? texteVeille(a, derniere, dateCourte(derniere.jour, true)) : '');
  const base = (appId: string) => APPLIS.find((x) => x.id === appId)?.base ?? '/';
  const lie = $derived(a.lie ? APPLIS.find((x) => x.id === a.lie) ?? null : null);
  // Écho : le rythme de la semaine de Winning - Luther IA (vidéos, LinkedIn), que ses idées viennent remplir.
  const aPublier = $derived(a.lie === 'winning-luther-ia' ? rythme(semaine(lundi(jour)), reglages(), vagueDans(rendezVous().map((r) => r.v), lundi(jour))).filter((l) => l.geste === 'video' || l.geste === 'linkedin') : []);

  // Ouvrir la zone, c'est lire la dernière veille.
  $effect(() => { if (derniere && !derniere.lue) marquerLue(derniere.id); });

  let volet = $state<'coller' | 'notebook' | 'episode' | 'reglage' | null>(null);
  let ancienne = $state<string | null>(null);
  let video = $state<string | null>(null);
  const vu = (e: Episode) => { if (!e.vu) modifierEpisode(e.id, { vu: true }); };
  function retirer(e: Episode) {
    if (e.media) void magasin.db?.media.delete(e.media);
    supprimerEpisode(e.id);
  }
</script>

{#snippet points(e: Edition)}
  {#each parSection(e.points) as s (s.rubrique)}
  {#if s.rubrique}<h3 class="rubrique section">{s.rubrique}</h3>{/if}
  <ul class="g-liste filets">
    {#each s.points as { p, rang } (rang)}
      <li class="g-point">
        <h3>{p.titre}</h3>
        {#if p.clair}<span class="qui">En clair</span><p>{p.clair}</p>{/if}
        {#if p.implique}<span class="qui">Ce que ça implique</span><p>{p.implique}</p>{/if}
        {#if p.source}{#if /^https?:\/\//.test(p.source)}<a href={p.source} target="_blank" rel="noopener">{adresseCourte(p.source)}</a>{:else}<p class="discret">{p.source}</p>{/if}{/if}
        {#if lie && estIdee(p)}
          {@const pub = e.publies?.[rang]}
          {#if pub}
            <p class="publie">Publiée {pub.geste === 'video' ? 'en vidéo' : 'sur LinkedIn'} · <button type="button" class="lien gris" onclick={() => depublier(e.id, rang)}>Annuler</button></p>
          {:else}
            <div class="publier">
              <button type="button" class="puce" onclick={() => publier(e.id, rang, 'video')}>Publiée en vidéo</button>
              <button type="button" class="puce" onclick={() => publier(e.id, rang, 'linkedin')}>Publiée sur LinkedIn</button>
            </div>
          {/if}
        {/if}
      </li>
    {/each}
  </ul>
  {/each}
{/snippet}

<Coque titre={a.nom} surtitre={a.theme} retour="/agents" relief
  action={{ label: 'Préparer le podcast', onclick: () => (volet = 'notebook') }}
  secondaire={nathan ? null : { label: 'Coller la veille', onclick: () => (volet = 'coller') }}>
  <p class="discret mission">{a.mission}</p>
  {#if !nathan}<p class="g-etat" class:alerte={etat.etat === 'en-retard'}>{etatMots(etat.etat, derniere?.jour ?? null, jour)} · {rythmeMots(a.rythme)}{derniere && etat.etat === 'a-jour' ? ` · prochaine le ${dateCourte(prochaineVeille(a.rythme, derniere.jour, jour))}` : ''}</p>{/if}

  {#if lie}
    <a class="epaisse ligne-carte rythme" href={lie.base}>
      <span class="corps"><strong>{lie.nom}</strong>
        <small>{aPublier.length ? aPublier.map((l) => `${l.nom} ${Math.min(l.fait, l.cible)}/${l.cible}`).join(' · ') : 'Ton rythme de la semaine'}</small></span>
      <span aria-hidden="true">›</span>
    </a>
  {/if}

  {#if nathan}
    <h2 class="rubrique g-etiq">{liste.filter((r) => r.jours !== null).length ? 'Ce que Nathan te dit' : 'Rien à te reprocher aujourd’hui'}</h2>
    <ul class="g-liste">
      {#each liste as r (r.app.id)}
        <li>
          <div class="epaisse reprise" class:inverse={r.niveau === 'severe'}>
            <span class="rubrique">{r.nom}{r.jours !== null ? ` · ${r.jours} jours` : ' · jamais ouverte'}</span>
            <p class="dit">{r.texte}</p>
            <p class="verset">« {r.app.verset} » <span>{r.app.ref}</span></p>
            <a class="lien" href={base(r.app.id)}>Ouvrir {r.nom}</a>
          </div>
        </li>
      {/each}
    </ul>
    {#if !liste.length}<p class="discret">Toutes tes applications ont servi à temps. « Celui qui est fidèle dans les moindres choses l’est aussi dans les grandes » (Luc 16:10).</p>{/if}
  {:else if derniere}
    <h2 class="rubrique g-etiq">Veille du {dateCourte(derniere.jour, true)}</h2>
    {@render points(derniere)}
  {:else}
    <p class="discret vide">Pas encore de veille. Quand Claude t’envoie celle de {a.nom}, touche « Coller la veille ».</p>
  {/if}

  <h2 class="rubrique g-etiq">Épisodes</h2>
  {#if eps.length}
    <ul class="g-liste filets">
      {#each eps as e (e.id)}
        <li class="g-point">
          <button type="button" class="rang" aria-expanded={video === e.id} onclick={() => (video = video === e.id ? null : e.id)}>
            <span><span class="qui">{dateCourte(e.jour, true)}</span><b>{e.titre}</b></span>
            {#if !e.vu}<span class="g-pt" aria-label="Pas encore vu"></span>{/if}
          </button>
          {#if video === e.id}
            <Video episode={e} onvu={() => vu(e)} />
            <Supprimer texte="Retirer l’épisode" onconfirme={() => retirer(e)} />
          {/if}
        </li>
      {/each}
    </ul>
  {:else}<p class="discret">Aucun épisode encore. « Préparer le podcast » te guide dans NotebookLM.</p>{/if}

  {#if eds.length > 1}
    <h2 class="rubrique g-etiq">Veilles d’avant</h2>
    <ul class="g-liste filets">
      {#each eds.slice(1) as e (e.id)}
        <li>
          <button type="button" class="rang" aria-expanded={ancienne === e.id} onclick={() => (ancienne = ancienne === e.id ? null : e.id)}>
            <span>{dateCourte(e.jour, true)} · {e.points.length} point{e.points.length > 1 ? 's' : ''}</span><span class="discret">{ilYa(e.jour, jour)}</span>
          </button>
          {#if ancienne === e.id}{@render points(e)}<Supprimer texte="Supprimer cette veille" onconfirme={() => supprimerEdition(e.id)} />{/if}
        </li>
      {/each}
    </ul>
  {/if}

  <div class="g-bas">
    <button type="button" class="lien" onclick={() => (volet = 'episode')}>Ajouter l’épisode</button>
    {#if derniere}<Supprimer texte="Supprimer la dernière veille" onconfirme={() => supprimerEdition(derniere.id)} />{/if}
    <button type="button" class="lien gris" onclick={() => (volet = 'reglage')}>Régler {a.nom}</button>
  </div>

  {#if volet === 'coller'}<VoletColler agentId={a.id} onfermer={() => (volet = null)} />{/if}
  {#if volet === 'notebook'}<VoletNotebook agent={a} edition={derniere} {texte} onfermer={() => (volet = null)} onepisode={() => (volet = 'episode')} />{/if}
  {#if volet === 'episode'}<VoletEpisode agent={a} onfermer={() => (volet = null)} />{/if}
  {#if volet === 'reglage'}<VoletReglage agent={a} onfermer={() => (volet = null)} />{/if}
</Coque>

<style>
  .mission { margin: -6px 0 8px; line-height: 1.5; }
  .vide { margin-top: 20px; line-height: 1.55; }
  .reprise .dit { margin: 8px 0; font-family: var(--serif); font-size: 19px; line-height: 1.35; }
  .reprise .verset { margin: 0 0 6px; font-size: 14px; line-height: 1.5; opacity: 0.8; }
  .reprise .verset span { white-space: nowrap; font-weight: 600; }
  .reprise.inverse .lien { color: var(--papier); }
  .rang b { font-weight: 600; font-size: 16px; }
  .qui { display: block; }
  .section { margin: 18px 0 0; }
  .publier { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
  .publier .puce { min-height: 44px; }
  .publie { font-size: 14px; color: var(--gris); }
  .publie .lien { padding: 0; font-size: 14px; }
  .rythme { margin-top: 12px; }
</style>
