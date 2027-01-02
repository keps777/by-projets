<script lang="ts">
  // Mes lectures : mes projets et les livres que je lis ; noter se fait depuis le livre (spec §23).
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui, horloge } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import VoletCorriger from '../composants/VoletCorriger.svelte';
  import { commencerSouhait, enCours, lecture, type LivreVu, type ProjetVu, type SouhaitVu } from '../depot.ts';
  import { chronoTexte, creneaux, duree, jourDit, jourLong, pagesDeLaSeance } from '../logique.ts';
  import { avancementObjectif, periodeDite } from '../avancement.ts';
  import { nomUnite, objectifDe } from '../memoire.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre } from '../choix.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const lus = $derived(enCours(l));
  const finis = $derived(l.livres.filter((b) => b.statut === 'fini'));
  const cotes = $derived(l.livres.filter((b) => b.statut === 'cote'));
  const chrono = $derived(seance.chrono);
  const duJour = $derived(l.seances.filter((s) => s.jour === auj));
  const pages = $derived(duJour.reduce((t, s) => t + pagesDeLaSeance(s), 0));
  const temps = $derived(duJour.reduce((t, s) => t + s.temps, 0) + (seance.enDirect(horloge.maintenant)?.secondes ?? 0));

  const termines = $derived(new Set(finis.map((b) => b.id)));
  function avancee(p: ProjetVu): { sous: string; part: number } {
    const periode = avancementObjectif(p, l.seances, auj);
    if (periode) {
      const { unite } = objectifDe(p);
      return { sous: `${periode.fait} / ${periode.cible} ${nomUnite(unite, periode.cible)} ${periodeDite(p)}`, part: periode.fait / periode.cible };
    }
    const c = creneaux(p, (r) => termines.has(r), auj);
    const faits = c.filter((x) => x.etat === 'fait').length, retard = c.filter((x) => x.etat === 'retard').length;
    return { sous: `${faits} / ${p.livres.length} livres${retard ? ` · ${retard} en retard` : ` · avant le ${jourDit(c.at(-1)?.fin ?? p.debut, auj)}`}`, part: faits / Math.max(1, p.livres.length) };
  }

  let choisi = $state<string | null>(null);
  const livre = $derived(l.livres.find((b) => b.id === choisi));

  function lire(b: LivreVu) {
    if (chrono === 'repos') { choisirLivre(b.id); seance.demarrer(b.id); }
    routeur.aller('/lire/seance');
  }
  function commencer(s: SouhaitVu) {
    const id = commencerSouhait(s);
    if (id) choisirLivre(id);
  }
  const ajouter = { label: 'Ajouter un livre', onclick: () => routeur.aller('/lire/ajouter') };
  const action = $derived(chrono !== 'repos'
    ? { label: `Revenir à la séance · ${chronoTexte(seance.secondes(horloge.maintenant))}`, onclick: () => routeur.aller('/lire/seance') }
    : ajouter);
  const secondaire = $derived(chrono !== 'repos' ? ajouter : undefined);
</script>

<Coque titre="Mes lectures" surtitre={jourLong(auj)} {action} {secondaire} onglets={onglets('lectures')} ruban={false}>
  <p class="jour">Aujourd’hui : <b>{pages}</b> {pages > 1 ? 'pages' : 'page'}{#if temps}{' · '}<b>{duree(temps)}</b>{/if}</p>

  <section aria-label="Mes projets">
    <h2 class="rubrique">Mes projets</h2>
    <div class="l-pile">
      {#each l.projets as p (p.id)}
        {@const a = avancee(p)}
        <a class="l-carte projet" href="/lire/projet/{p.id}" aria-label="{p.titre} : {a.sous}">
          <span class="l-corps">
            <span class="l-titre">{p.titre}</span>
            <span class="l-sur">{a.sous}</span>
            <span class="barre"><span style:width="{Math.min(100, a.part * 100)}%"></span></span>
          </span>
          <span class="l-chevron" aria-hidden="true">›</span>
        </a>
      {/each}
    </div>
    <a class="lien" href="/lire/projet/nouveau">+ Nouveau projet</a>
  </section>

  <section aria-label="Je lis">
    <h2 class="rubrique">Je lis</h2>
    {#if !lus.length}<p class="discret">Aucun livre en cours. Ajoute celui que tu as entre les mains.</p>{/if}
    <div class="l-pile">
      {#each lus as b (b.id)}
        <article class="livre" aria-label={b.titre}>
          <p class="l-titre">{b.titre}</p>
          <p class="l-sur">{b.auteur ? `${b.auteur} · ` : ''}page {b.page}{b.total ? ` sur ${b.total}` : ''}</p>
          {#if b.total}<span class="barre"><span style:width="{Math.min(100, (b.page / b.total) * 100)}%"></span></span>{/if}
          <div class="boutons">
            <button type="button" class="plein" onclick={() => lire(b)}>Lire</button>
            <button type="button" onclick={() => (choisi = b.id)}>Ma page</button>
            <button type="button" onclick={() => routeur.aller(`/lire/noter?livre=${b.id}`)}>Noter</button>
          </div>
        </article>
      {/each}
    </div>
  </section>

  {#each [{ nom: 'Livres finis', liste: finis }, { nom: 'Mis de côté', liste: cotes }] as g (g.nom)}
    {#if g.liste.length}
      <details>
        <summary>{g.nom} · {g.liste.length}</summary>
        <div class="filets">
          {#each g.liste as b (b.id)}<button type="button" class="rang" onclick={() => (choisi = b.id)}><span>{b.titre}</span></button>{/each}
        </div>
      </details>
    {/if}
  {/each}
  {#if l.souhaits.length}
    <details>
      <summary>À lire · {l.souhaits.length}</summary>
      <div class="filets">
        {#each l.souhaits as s (s.id)}<button type="button" class="rang" aria-label="Commencer {s.titre}" onclick={() => commencer(s)}><span>{s.titre}</span><span class="discret">Commencer</span></button>{/each}
      </div>
    </details>
  {/if}

  {#if livre}{#key livre.id}<VoletCorriger {livre} onfermer={() => (choisi = null)} />{/key}{/if}
</Coque>

<style>
  .jour { margin: 0 0 20px; font-size: 16px; color: var(--gris); }
  .jour b { color: var(--encre); }
  section { flex: none; margin-bottom: 24px; }
  h2 { margin: 0 0 8px; }
  .projet .l-corps { gap: 6px; }
  .barre { display: block; height: 6px; border-radius: 3px; background: var(--trait); overflow: hidden; }
  .barre span { display: block; height: 100%; background: var(--encre); }
  .livre { background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 16px; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; }
  .livre p { margin: 0; }
  .boutons { display: flex; gap: 8px; margin-top: 4px; }
  .boutons button { flex: 1; min-height: 44px; border-radius: 12px; border: 1px solid var(--milieu); background: none; color: var(--encre); font: 600 15px var(--sans); }
  .boutons .plein { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  details { flex: none; margin-bottom: 8px; }
  summary { min-height: 44px; line-height: 44px; font-weight: 600; color: var(--gris); cursor: pointer; }
</style>
