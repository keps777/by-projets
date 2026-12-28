<script lang="ts">
  // La zone d'un agent : sa mission, sa dernière veille expliquée, ses épisodes vidéo, le podcast à préparer (spec §44).
  // Pour Appius : ce qu'il reproche aujourd'hui, application par application.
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
  import { avancee, etatCourt } from '../vue.ts';
  import Medaille from '../composants/Medaille.svelte';
  import Copier from '../composants/Copier.svelte';
  import Affiche from '../composants/Affiche.svelte';
  import AjouterVideo from '../composants/AjouterVideo.svelte';
  import { onglets } from '../onglets.ts';
  import { consigneVeille } from '../prompts.ts';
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
  // MentorIA : le rythme de la semaine de Winning - Luther IA (vidéos, LinkedIn), que ses idées viennent remplir.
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
  {#each parSection(e.points) as sec (sec.rubrique)}
  {#if sec.rubrique}<h3 class="rubrique section">{sec.rubrique}</h3>{/if}
  <ol class="g-liste bulletin">
    {#each sec.points as { p, rang } (rang)}
      <li class="epaisse point">
        <div class="tete"><span class="pastille fort num">{rang + 1}</span><h3>{p.titre}</h3></div>
        <ul class="puces-texte">
          {#if p.clair}<li><b>En clair</b> {p.clair}</li>{/if}
          {#if p.implique}<li class="implique"><b>Pour toi</b> {p.implique}</li>{/if}
        </ul>
        {#if p.source}{#if /^https?:\/\//.test(p.source)}<a class="source" href={p.source} target="_blank" rel="noopener">{adresseCourte(p.source)} ↗</a>{:else}<p class="discret source">{p.source}</p>{/if}{/if}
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
  </ol>
  {/each}
{/snippet}

<Coque titre={a.nom} surtitre={a.theme} retour="/agents" relief
  action={{ label: 'Préparer le podcast', onclick: () => (volet = 'notebook') }}
  secondaire={nathan ? null : { label: 'Coller la veille', onclick: () => (volet = 'coller') }} onglets={onglets('agents')}>
  <div class="epaisse carte-agent">
    <svg class="medaille" viewBox="0 0 96 96" aria-hidden="true"><Medaille id={a.id} x={48} y={42} r={34} ton={nathan ? (liste.some((r) => r.jours !== null) ? 'rouge' : 'fort') : etat.etat === 'a-jour' ? 'fort' : 'doux'} /></svg>
    <div class="infos">
      <p class="mission">{a.mission}</p>
      {#if !nathan}
        <div class="jauge" role="img" aria-label="{etatMots(etat.etat, derniere?.jour ?? null, jour)}, {rythmeMots(a.rythme)}"><span style="width: {Math.round(avancee(a.rythme, derniere?.jour ?? null, etat.jours) * 100)}%" class:plein={etat.etat !== 'a-jour'}></span></div>
        <p class="g-etat" class:alerte={etat.etat === 'en-retard'}>{etatCourt(etat.etat, etat.jours)} · {rythmeMots(a.rythme)}{derniere && etat.etat === 'a-jour' ? ` · prochaine le ${dateCourte(prochaineVeille(a.rythme, derniere.jour, jour))}` : ''}</p>
      {/if}
    </div>
  </div>

  {#if eps.length}
    {@const e0 = eps[0]}
    <div class="podcast">
      {#if video === e0.id && (e0.media || e0.lien)}
        <Video episode={e0} onvu={() => vu(e0)} />
      {:else}
        <button type="button" class="poster" aria-label="Écouter {e0.titre}" onclick={() => { if (e0.media) video = e0.id; else if (e0.lien) { vu(e0); window.open(e0.lien, '_blank', 'noopener'); } }}>
          <Affiche agent={a} episode={e0} />
        </button>
      {/if}
      <div class="sous-poster">
        <span class="discret">{e0.media ? 'Dans l’app' : 'Sur NotebookLM'}{!e0.vu ? ' · nouveau' : ''}</span>
        {#if !e0.media}<AjouterVideo episode={e0} />{/if}
      </div>
    </div>
  {:else if !nathan}
    <button type="button" class="vide-podcast" onclick={() => (volet = 'notebook')}>
      <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h11v10H4zM15 11l5-3v8l-5-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /></svg>
      <span><b>Le podcast de {a.nom} arrive ici</b><small>Préparer le podcast avec NotebookLM</small></span>
    </button>
  {/if}

  {#if lie}
    <a class="epaisse ligne-carte rythme" href={lie.base}>
      <span class="corps"><strong>{lie.nom}</strong>
        <small>{aPublier.length ? aPublier.map((l) => `${l.nom} ${Math.min(l.fait, l.cible)}/${l.cible}`).join(' · ') : 'Ton rythme de la semaine'}</small></span>
      <span aria-hidden="true">›</span>
    </a>
  {/if}

  {#if nathan}
    <h2 class="rubrique g-etiq">{liste.filter((r) => r.jours !== null).length ? 'Ce qu’Appius te dit' : 'Rien à te reprocher aujourd’hui'}</h2>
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
    <details class="essentiel" open>
      <summary><span class="rubrique">L’essentiel · {dateCourte(derniere.jour, true)}</span><span class="discret">{derniere.points.length} points</span></summary>
      {@render points(derniere)}
    </details>
  {:else}
    <p class="discret vide">Pas encore de veille. Quand Claude t’envoie celle de {a.nom}, touche « Coller la veille ».</p>
  {/if}

  {#if eps.length > 1}
  <h2 class="rubrique g-etiq">Épisodes d’avant</h2>
    <ul class="g-liste">
      {#each eps.slice(1) as e (e.id)}
        <li class="epaisse">
          <button type="button" class="rang" aria-expanded={video === e.id} onclick={() => (video = video === e.id ? null : e.id)}>
            <span><span class="qui">{dateCourte(e.jour, true)}</span><b>{e.titre}</b></span>
            {#if !e.vu}<span class="g-pt" aria-label="Pas encore vu"></span>{:else}<span aria-hidden="true">▶</span>{/if}
          </button>
          {#if video === e.id}
            <Video episode={e} onvu={() => vu(e)} />
            <Supprimer texte="Retirer l’épisode" onconfirme={() => retirer(e)} />
          {/if}
        </li>
      {/each}
    </ul>
  {/if}

  {#if eds.length > 1}
    <h2 class="rubrique g-etiq">Veilles d’avant</h2>
    <ul class="g-liste">
      {#each eds.slice(1) as e (e.id)}
        <li class="epaisse">
          <button type="button" class="rang" aria-expanded={ancienne === e.id} onclick={() => (ancienne = ancienne === e.id ? null : e.id)}>
            <span>{dateCourte(e.jour, true)} · {e.points.length} point{e.points.length > 1 ? 's' : ''}</span><span class="discret">{ilYa(e.jour, jour)}</span>
          </button>
          {#if ancienne === e.id}{@render points(e)}<Supprimer texte="Supprimer cette veille" onconfirme={() => supprimerEdition(e.id)} />{/if}
        </li>
      {/each}
    </ul>
  {/if}

  <details class="epaisse consignes">
    <summary><b>Ce que {a.nom} a pour consigne</b><small>Sa veille et son podcast</small></summary>
    <h3 class="rubrique">Sa veille</h3>
    <pre>{consigneVeille(a)}</pre>
    <div class="forme"><Copier texte={consigneVeille(a)} label="Copier la consigne de veille" fait="Consigne copiée" /></div>
    <h3 class="rubrique">Son podcast (NotebookLM)</h3>
    <pre>{a.consigne}</pre>
  </details>

  <div class="g-bas">
    <button type="button" class="lien" onclick={() => (volet = 'episode')}>Ajouter l’épisode</button>
    {#if eps.length}<Supprimer texte="Retirer le dernier épisode" onconfirme={() => retirer(eps[0])} />{/if}
    {#if derniere}<Supprimer texte="Supprimer la dernière veille" onconfirme={() => supprimerEdition(derniere.id)} />{/if}
    <button type="button" class="lien gris" onclick={() => (volet = 'reglage')}>Régler {a.nom}</button>
  </div>

  {#if volet === 'coller'}<VoletColler agentId={a.id} onfermer={() => (volet = null)} />{/if}
  {#if volet === 'notebook'}<VoletNotebook agent={a} edition={derniere} {texte} onfermer={() => (volet = null)} onepisode={() => (volet = 'episode')} />{/if}
  {#if volet === 'episode'}<VoletEpisode agent={a} onfermer={() => (volet = null)} />{/if}
  {#if volet === 'reglage'}<VoletReglage agent={a} onfermer={() => (volet = null)} />{/if}
</Coque>

<style>
  .carte-agent { display: flex; gap: 14px; align-items: center; margin-top: -6px; }
  .medaille { flex: none; width: 92px; height: 92px; }
  .infos { flex: 1; min-width: 0; }
  .mission { margin: 0 0 10px; font-size: 14px; line-height: 1.45; color: var(--gris); }
  .jauge { height: 8px; border-radius: 4px; background: var(--r-creux); box-shadow: inset 0 2px 0 var(--r-ombre-creux); overflow: hidden; margin-bottom: 6px; }
  .jauge span { display: block; height: 100%; background: var(--encre); border-radius: 4px; }
  .jauge span.plein { background: var(--rouge); }
  .podcast { margin: 0 0 16px; }
  .poster { display: block; width: 100%; padding: 0; border: 0; background: none; border-radius: 16px; box-shadow: 0 6px 0 var(--r-tranche-inv); }
  .sous-poster { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
  .essentiel > summary { display: flex; align-items: baseline; justify-content: space-between; margin: 28px 0 10px; list-style: none; cursor: pointer; min-height: 44px; }
  .essentiel > summary::after { content: '▾'; color: var(--gris); margin-left: 8px; }
  .essentiel:not([open]) > summary::after { content: '▸'; }
  .vide-podcast { display: flex; align-items: center; gap: 14px; width: 100%; padding: 18px; margin: 0 0 16px; border: 1.5px dashed var(--r-bord); border-radius: 20px; background: none; color: var(--encre); text-align: left; font: inherit; }
  .vide-podcast span { display: flex; flex-direction: column; gap: 2px; }
  .vide-podcast small { font-size: 13px; color: var(--gris); }
  .bulletin { counter-reset: none; }
  .point .tete { display: flex; gap: 12px; align-items: flex-start; }
  .point .num { width: 34px; height: 34px; font-size: 16px; }
  .point h3 { margin: 4px 0 0; font-family: var(--serif); font-weight: 500; font-size: 20px; line-height: 1.25; overflow-wrap: anywhere; }
  .puces-texte { margin: 12px 0 8px; padding: 0 0 0 18px; display: flex; flex-direction: column; gap: 8px; }
  .puces-texte li { font-size: 15.5px; line-height: 1.5; overflow-wrap: anywhere; }
  .puces-texte b { font-weight: 700; margin-right: 4px; }
  .puces-texte .implique::marker { color: var(--rouge); }
  .source { display: inline-block; font-size: 13px; color: var(--gris); text-decoration: none; overflow-wrap: anywhere; }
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
  .consignes summary { display: flex; flex-direction: column; gap: 2px; cursor: pointer; list-style: none; }
  .consignes summary small { font-size: 13px; color: var(--gris); }
  .consignes h3 { margin: 16px 0 6px; }
  .consignes pre { white-space: pre-wrap; font-family: var(--sans); font-size: 13.5px; line-height: 1.5; margin: 0 0 10px; overflow-wrap: anywhere; }
</style>
