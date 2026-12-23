<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Compagnons from '../composants/Compagnons.svelte';
  import Moments from '../composants/Moments.svelte';
  import NonMarques from '../composants/NonMarques.svelte';
  import Paysage from '../composants/Paysage.svelte';
  import { ajouterJours, dans, heure, jourLong } from '../dates.ts';
  import { projets } from '../depot.ts';
  import { mots } from '../depot-mots.ts';
  import { avancement, moments, prie, prochainMoment } from '../journee.ts';
  import { duJour, etat, prochain, toutesDates, vecus } from '../logique.ts';
  import { estNourriture, FORMES, formeDe, sans } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const m = $derived(maintenantLocal());
  const tous = $derived(projets());
  const d = $derived(duJour(tous, m.jour));
  const suivant = $derived(prochain(tous, m.jour));
  const veille = $derived(!d && suivant && suivant.jeune.jour === ajouterJours(m.jour, 1) ? suivant : null);
  const passes = $derived(toutesDates(tous).filter((x) => etat(x.jeune, m.jour) === 'passe' && !x.projet.exauce));
  const cle = $derived(d ? formeDe(d.projet, d.jeune) : null);
  const forme = $derived(cle ? FORMES[cle] : null);
  const repas = $derived(!!cle && estNourriture(cle));
  const rompu = $derived(d?.jeune.rompu ?? null);
  // Avant le début d'un jeûne sans manger, il n'y a encore rien à rompre.
  const commence = $derived(!!forme && (!repas || m.minutes >= forme.debut));
  const leSoir = $derived(!!forme && m.minutes >= forme.fin);
  const liste = $derived(d && cle ? moments(d.projet, cle) : []);
  const moment = $derived(prochainMoment(liste, m.minutes));
  const relu = $derived(!!d && mots().some((x) => x.jeuneId === d.jeune.id));
  const part = $derived(!d || !cle ? null : avancement(cle, rompu ? (rompu.jour > d.jeune.jour ? FORMES[cle].fin : rompu.minutes) : m.minutes));
  const reperes = $derived(
    d && cle ? liste.filter((x) => x.minutes >= FORMES[cle].debut && x.minutes <= FORMES[cle].fin)
      .map((x) => ({ t: avancement(cle, x.minutes), fait: prie(d.jeune, x, liste) })) : []
  );

  const aller = (c: string) => () => routeur.aller(c);
  const prier = (id: string) => aller(`/jeuner/moment/${id}`);

  const action = $derived.by(() => {
    if (!d) {
      if (veille && !veille.jeune.pret) return { label: 'Préparer demain', onclick: aller(`/jeuner/veille/${veille.jeune.id}`) };
      if (veille) return { label: 'Prier pour cette intention', onclick: prier(veille.projet.id) };
      return { label: tous.length ? 'Prévoir un jeûne' : 'Prévoir mon premier jeûne', onclick: aller('/jeuner/prevoir') };
    }
    if (rompu) return relu
      ? { label: 'Écrire un merci', onclick: aller(`/jeuner/ecrire?projet=${d.projet.id}&genre=merci`) }
      : { label: 'Relire ma journée', onclick: aller(`/jeuner/relecture/${d.jeune.id}`) };
    if (leSoir) return { label: repas ? 'Rompre en douceur' : 'Terminer en douceur', onclick: aller(`/jeuner/rompre/${d.jeune.id}`) };
    return { label: 'Prier maintenant', onclick: prier(d.projet.id) };
  });
  const secondaire = $derived.by(() => {
    if (d && leSoir && !rompu) return { label: 'Prier maintenant', onclick: prier(d.projet.id) };
    if (!d && suivant && !(veille && veille.jeune.pret)) return { label: 'Prier pour cette intention', onclick: prier(suivant.projet.id) };
    return null;
  });

  const quoi = $derived(!d || !cle ? '' : cle === 'autre' ? sans(d.projet.quoi) : cle === 'repas' ? 'un repas' : 'jusqu’à ' + FORMES[cle].grand);
  const surtitre = $derived(d ? `${jourLong(m.jour)} · ${quoi}` : jourLong(m.jour));
  const titre = $derived(d ? d.projet.intention : veille ? 'Demain, tu jeûnes' : tous.length ? 'Pas de jeûne aujourd’hui' : 'Cherche Dieu dans le jeûne');
  const PAS = [['Dis pour quoi', 'une intention, en quelques mots'], ['Choisis une forme douce', 'un repas, ou des écrans en moins'], ['Le jour venu, prie', 'et note ce que tu reçois']];
</script>

<Coque {titre} {surtitre} {action} {secondaire} onglets={onglets('auj')}>
  <Paysage label={d ? 'La journée de jeûne' : 'Des collines au matin'} {part} {reperes}>
    {#if d && forme}
      <div class="heure">
        {#if rompu}<span class="grand">Merci</span><span class="detail">{repas ? 'jeûne rompu' : 'jeûne terminé'} à {heure(rompu.minutes)}</span>
        {:else if !commence}<span class="petit">le jeûne commence à</span><span class="grand">{heure(forme.debut)}</span><span class="detail">{dans(forme.debut - m.minutes)}</span>
        {:else if leSoir}<span class="grand">{heure(forme.fin)}</span><span class="detail">{repas ? 'le moment de rompre est là' : 'la journée s’achève'}</span>
        {:else if moment}<span class="petit">prochaine prière</span><span class="grand">{heure(moment.minutes)}</span><span class="detail">{dans(moment.minutes - m.minutes)}</span>
        {:else}<span class="petit">le jeûne va jusqu’à</span><span class="grand">{heure(forme.fin)}</span><span class="detail">reste avec Dieu</span>{/if}
      </div>
      <div class="bouts">
        <span><b>{heure(forme.debut)}</b>début</span>
        {#if rompu || !commence}<span class="droite"><b>{heure(forme.fin)}</b>fin</span>
        {:else}<button type="button" class="droite" onclick={aller(`/jeuner/rompre/${d.jeune.id}`)}><b>{heure(forme.fin)} ›</b>{repas ? 'rompre' : 'terminer'}</button>{/if}
      </div>
    {:else}
      <div class="heure vide">
        <span class="detail">{veille ? `${veille.projet.intention}`
          : tous.length ? 'Un jour sans jeûne est aussi un jour avec Dieu.'
          : 'Jeûner, c’est laisser un repas, ou autre chose, pour prier et écouter Dieu.'}</span>
      </div>
    {/if}
  </Paysage>

  <div class="pile">
    {#if d && cle}
      {#if !rompu}<Moments projet={d.projet} jeune={d.jeune} forme={cle} />{/if}
      <a class="carte" href="/jeuner/projet/{d.projet.id}">
        <span class="entete"><span class="titre-carte">{d.rang}{d.rang === 1 ? 'er' : 'e'} jour sur {d.projet.jeunes.length}</span><span class="sous">{d.jeune.etape} ›</span></span>
        <span class="barres" role="img" aria-label="{vecus(d.projet)} sur {d.projet.jeunes.length} vécus">
          {#each d.projet.jeunes as j (j.id)}<span class:fait={!!j.rompu} class:la={j.id === d.jeune.id && !j.rompu}></span>{/each}
        </span>
      </a>
      {#if d.projet.avec}<Compagnons avec={d.projet.avec} titre={d.projet.avec} sous="avec toi pour ce jeûne" />{/if}
      {#if (rompu || leSoir) && suivant && suivant.jeune.jour === ajouterJours(m.jour, 1) && !suivant.jeune.pret}
        <a class="carte" href="/jeuner/veille/{suivant.jeune.id}"><span class="titre-carte">Demain aussi, tu jeûnes</span><span class="sous">{suivant.projet.intention} · préparer ›</span></a>
      {/if}
    {:else if suivant}
      <a class="carte" href="/jeuner/projet/{suivant.projet.id}">
        <span class="titre-carte">{veille ? 'Demain' : `Prochain : ${jourLong(suivant.jeune.jour).toLowerCase()}`}</span>
        <span class="sous">{suivant.projet.intention} · {suivant.jeune.etape}</span>
      </a>
      {#if veille?.jeune.pret}<p class="discret centre">Tout est prêt pour demain.</p>{/if}
    {/if}
    <NonMarques dates={passes} />
    {#if !tous.length}
      <ol class="carte pas">
        {#each PAS as [quoiFaire, comment], i (i)}
          <li><span class="num" aria-hidden="true">{i + 1}</span><span><span class="titre-carte">{quoiFaire}</span><span class="sous">{comment}</span></span></li>
        {/each}
      </ol>
    {/if}
    <a class="carte" href="/jeuner/lire"><span class="titre-carte">Lire sur la prière et le jeûne</span><span class="sous">Quelques passages à prendre lentement ›</span></a>
  </div>
</Coque>

<style>
  .heure { position: absolute; left: 0; right: 0; top: 30%; text-align: center; display: flex; flex-direction: column; align-items: center; pointer-events: none; }
  .grand { font-family: var(--serif); font-weight: 500; font-size: clamp(48px, 15vw, 66px); line-height: 1; }
  .petit { font-size: 13px; color: var(--gris); margin-bottom: 4px; }
  .detail { font-size: 14px; color: var(--gris); margin-top: 6px; }
  .vide { top: 31%; padding: 0 92px; overflow-wrap: anywhere; }
  .vide .detail { font-size: 15px; line-height: 1.55; }
  .bouts { position: absolute; left: 36px; right: 30px; top: 65%; display: flex; justify-content: space-between; font-size: 13px; color: var(--gris); }
  .bouts > * { display: flex; flex-direction: column; min-height: 44px; }
  .bouts b { color: var(--encre); font-weight: 600; }
  .bouts button { background: none; border: 0; padding: 0; font: inherit; color: inherit; }
  .bouts .droite { align-items: flex-end; }
  .barres { display: flex; gap: 4px; margin-top: 12px; }
  .barres span { flex: 1; height: 6px; border-radius: 3px; background: var(--trait); }
  .barres .fait { background: var(--encre); }
  .barres .la { background: var(--gris); }
  .pas { list-style: none; margin: 0; display: flex; flex-direction: column; gap: 14px; }
  .pas li { display: flex; align-items: center; gap: 14px; }
  .num { width: 34px; height: 34px; flex: none; border-radius: 50%; border: 1px solid var(--gris); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 17px; }
</style>
