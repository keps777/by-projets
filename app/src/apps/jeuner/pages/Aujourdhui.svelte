<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Compagnons from '../composants/Compagnons.svelte';
  import NonMarques from '../composants/NonMarques.svelte';
  import Paysage from '../composants/Paysage.svelte';
  import { dans, heure, jourLong, nomJour } from '../dates.ts';
  import { projets } from '../depot.ts';
  import { avancement, duJour, etat, moments, prie, prochain, prochainMoment, toutesDates, vecus } from '../logique.ts';
  import { FORMES } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const m = $derived(maintenantLocal());
  const tous = $derived(projets());
  const d = $derived(duJour(tous, m.jour));
  const suivant = $derived(prochain(tous, m.jour));
  const passes = $derived(toutesDates(tous).filter((x) => etat(x.jeune, m.jour) === 'passe' && !x.projet.exauce));
  const forme = $derived(d ? FORMES[d.projet.forme] : null);
  const rompu = $derived(!!d?.jeune.rompu);
  const leSoir = $derived(!!forme && m.minutes >= forme.fin);
  const moment = $derived(d ? prochainMoment(d.projet.forme, m.minutes) : null);
  const reperes = $derived(
    d && d.projet.forme !== 'repas'
      ? moments(d.projet.forme).map((x) => ({ t: avancement(d.projet.forme, x.minutes), fait: prie(d.jeune, x) }))
      : []
  );

  const prier = (id: string) => routeur.aller(`/jeuner/moment/${id}`);
  const rompre = () => d && routeur.aller(`/jeuner/rompre/${d.jeune.id}`);

  const action = $derived.by(() => {
    if (!d) return { label: tous.length ? 'Prévoir un jeûne' : 'Prévoir mon premier jeûne', onclick: () => routeur.aller('/jeuner/prevoir') };
    if (rompu) return { label: 'Écrire un merci', onclick: () => routeur.aller(`/jeuner/ecrire?projet=${d.projet.id}&genre=merci`) };
    if (leSoir) return { label: 'Rompre en douceur', onclick: rompre };
    return { label: 'Prier maintenant', onclick: () => prier(d.projet.id) };
  });
  const secondaire = $derived.by(() => {
    if (d && leSoir && !rompu) return { label: 'Prier maintenant', onclick: () => prier(d.projet.id) };
    if (!d && suivant) return { label: 'Prier pour ce projet', onclick: () => prier(suivant.projet.id) };
    return null;
  });

  const surtitre = $derived(d ? `${jourLong(m.jour)} · ${d.projet.forme === 'repas' ? 'un repas' : 'jusqu’à ' + forme!.grand}` : jourLong(m.jour));
  const titre = $derived(d ? d.projet.intention : tous.length ? 'Pas de jeûne aujourd’hui' : 'Cherche Dieu dans le jeûne');
</script>

<Coque {titre} {surtitre} {action} {secondaire} onglets={onglets('auj')}>
  <Paysage label={d ? 'La journée de jeûne' : 'Des collines au matin'} part={d ? (rompu ? 1 : avancement(d.projet.forme, m.minutes)) : null} {reperes}>
    {#if d && forme}
      <div class="heure">
        {#if rompu}<span class="grand">Merci</span><span class="detail">jeûne rompu à {heure(d.jeune.rompu!.minutes)}</span>
        {:else if moment}<span class="grand">{heure(moment.minutes)}</span><span class="detail">{moment.nom} · {dans(moment.minutes - m.minutes)}</span>
        {:else}<span class="grand">{heure(forme.fin)}</span><span class="detail">le moment de rompre est là</span>{/if}
      </div>
      <div class="bouts">
        <span><b>{heure(forme.debut)}</b>début</span>
        {#if rompu}<span class="droite"><b>{heure(forme.fin)}</b>fin</span>
        {:else}<button type="button" class="droite" onclick={rompre}><b>{heure(forme.fin)} ›</b>rompre</button>{/if}
      </div>
    {:else}
      <div class="heure vide">
        <span class="detail">{tous.length
          ? 'Un jour sans jeûne est aussi un jour avec Dieu.'
          : 'Dis pour quoi tu jeûnes, choisis une forme douce et un jour. L’eau reste permise.'}</span>
      </div>
    {/if}
  </Paysage>

  <div class="pile">
    {#if d}
      <a class="carte" href="/jeuner/projet/{d.projet.id}">
        <span class="entete"><span class="titre-carte">{d.rang}{d.rang === 1 ? 'er' : 'e'} jour sur {d.projet.jeunes.length}</span><span class="sous">{d.jeune.etape} ›</span></span>
        <span class="barres" role="img" aria-label="{vecus(d.projet)} sur {d.projet.jeunes.length} vécus">
          {#each d.projet.jeunes as j (j.id)}<span class:fait={!!j.rompu} class:la={j.id === d.jeune.id && !j.rompu}></span>{/each}
        </span>
      </a>
      {#if d.projet.avec}<Compagnons avec={d.projet.avec} titre={d.projet.avec} sous="avec toi pour ce jeûne" />{/if}
    {:else if suivant}
      <a class="carte" href="/jeuner/projet/{suivant.projet.id}">
        <span class="titre-carte">Prochain : {nomJour(suivant.jeune.jour)} {jourLong(suivant.jeune.jour).replace(/^\S+ /, '')}</span>
        <span class="sous">{suivant.projet.intention} · {suivant.jeune.etape}</span>
      </a>
    {/if}
    <NonMarques dates={passes} />
  </div>
</Coque>

<style>
  .heure { position: absolute; left: 0; right: 0; top: 33%; text-align: center; display: flex; flex-direction: column; align-items: center; pointer-events: none; }
  .grand { font-family: var(--serif); font-weight: 500; font-size: clamp(48px, 15vw, 66px); line-height: 1; }
  .detail { font-size: 14px; color: var(--gris); margin-top: 6px; }
  .vide { top: 31%; padding: 0 92px; }
  .vide .detail { font-size: 15px; line-height: 1.55; }
  .bouts { position: absolute; left: 36px; right: 30px; top: 65%; display: flex; justify-content: space-between; font-size: 13px; color: var(--gris); }
  .bouts > * { display: flex; flex-direction: column; min-height: 44px; }
  .bouts b { color: var(--encre); font-weight: 600; }
  .bouts button { background: none; border: 0; padding: 0; font: inherit; color: inherit; }
  .bouts .droite { align-items: flex-end; }
  .entete { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .barres { display: flex; gap: 4px; margin-top: 12px; }
  .barres span { flex: 1; height: 6px; border-radius: 3px; background: var(--trait); }
  .barres .fait { background: var(--encre); }
  .barres .la { background: var(--gris); }
</style>
