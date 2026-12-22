<script lang="ts">
  // Tous les comptes-rendus envoyés, et ce qui est parti (spec §24).
  import { moisDe } from '@core/dates.ts';
  import Coque from '../commun/Coque.svelte';
  import Volet from '../../ui/Volet.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { texteDuContenu } from '../../screens/rapports/calcul.ts';
  import { rapportsEnregistres } from '../../screens/rapports/donnees.ts';
  import { jourAbrege, libelleJourCourt, libelleJourLong, libelleMois, libellePeriode, periodeDe } from '../../screens/rapports/periodes.ts';
  import { historique, type EntreeHistorique } from './logique.ts';
  import { envoisEnregistres } from './envois.ts';
  import { etat, onglets, quand } from './etat.svelte.ts';
  import { copier, envoyer } from './partage.ts';

  const rapports = $derived(rapportsEnregistres());
  const tout = $derived(historique(rapports, envoisEnregistres()));
  let limite = $state(30);
  const parMois = $derived.by(() => {
    const res: { mois: string; entrees: EntreeHistorique[] }[] = [];
    for (const e of tout.slice(0, limite)) {
      const m = moisDe(e.debut);
      if (res.at(-1)?.mois !== m) res.push({ mois: m, entrees: [] });
      res.at(-1)!.entrees.push(e);
    }
    return res;
  });

  const titre = (e: EntreeHistorique) => (e.vue === 'jour' ? `${jourAbrege(e.debut)} ${libelleJourCourt(e.debut)}` : libellePeriode(periodeDe(e.vue, e.debut)));

  let ouverte = $state<EntreeHistorique | null>(null);
  const texte = $derived.by(() => {
    const e = ouverte;
    if (!e) return '';
    if (e.texte != null) return e.texte;
    const r = rapports.find((x) => x.jour === e.debut && x.envoye_a);
    return texteDuContenu(r?.contenu, etat.signature.nom, etat.signature.langue) ?? '';
  });
  function voirLaJournee(e: EntreeHistorique): void { ouverte = null; routeur.aller(`/compte-rendu/jour/${e.debut}`); }
</script>

<Coque titre="Mes comptes-rendus." onglets={onglets('historique')}>
  <div class="page">
    {#if !tout.length}
      <p class="discret">Aucun compte-rendu envoyé pour l’instant.</p>
    {/if}
    {#each parMois as g (g.mois)}
      <section aria-label={libelleMois(g.mois)}>
        <h2 class="rubrique">{libelleMois(g.mois)}</h2>
        <ul class="filets">
          {#each g.entrees as e (e.cle)}
            <li>
              <button type="button" onclick={() => (ouverte = e)}>
                <span class="corps">
                  <span class="nom">{titre(e)}</span>
                  <span class="meta">Envoyé le {quand(e.le)}{e.destinataire ? ` · ${e.destinataire}` : ''}</span>
                </span>
                <span class="chevron" aria-hidden="true">›</span>
              </button>
            </li>
          {/each}
        </ul>
      </section>
    {/each}
    {#if tout.length > limite}<button type="button" class="lien" onclick={() => (limite += 30)}>Afficher plus</button>{/if}
  </div>

  <Volet ouvert={ouverte != null} onfermer={() => (ouverte = null)} label="Compte-rendu envoyé">
    {#if ouverte}
      {@const e = ouverte}
      <h2>{e.vue === 'jour' ? libelleJourLong(e.debut) : titre(e)}</h2>
      <p class="texte" data-testid="texte-envoye">{texte}</p>
      <div class="actions">
        <button type="button" class="puce" onclick={() => copier(texte)}>Copier</button>
        <button type="button" class="puce" onclick={() => envoyer(texte, titre(e))}>Envoyer à nouveau</button>
        {#if e.vue === 'jour'}<button type="button" class="puce" onclick={() => voirLaJournee(e)}>Voir la journée</button>{/if}
      </div>
    {/if}
  </Volet>
</Coque>

<style>
  .page { display: flex; flex-direction: column; gap: 24px; }
  h2.rubrique { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; margin: 0 0 4px; }
  ul { list-style: none; margin: 0; padding: 0; }
  li button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 10px 0; background: none; border: 0; text-align: left; color: var(--encre); }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .nom { font-weight: 700; font-size: 15px; }
  .meta { font-size: 13px; color: var(--gris); }
  .chevron { color: var(--gris); font-size: 20px; }
  .lien { min-height: 44px; align-self: center; }
  .texte { margin: 0; font-size: 14px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .puce { min-height: 44px; border-radius: 22px; }
</style>
