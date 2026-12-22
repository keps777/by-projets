<script lang="ts">
  // Tous les comptes-rendus envoyés, et ce qui est parti (spec §24).
  import { joursDuMois, moisDe, premierDuMois } from '@core/dates.ts';
  import Volet from '../../ui/Volet.svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { texteDuContenu } from '../../screens/rapports/calcul.ts';
  import { rapportsEnregistres } from '../../screens/rapports/donnees.ts';
  import { decaler, libelleJourCourt, libelleJourLong, libelleMois, nomMois, periodeDe } from '../../screens/rapports/periodes.ts';
  import Cadre from './Cadre.svelte';
  import Fanion from './Fanion.svelte';
  import { historique, type EntreeHistorique } from './logique.ts';
  import { envoisEnregistres } from './envois.ts';
  import { etat, onglets, quand } from './etat.svelte.ts';
  import { copier, envoyer } from './partage.ts';
  import { recordEnvois, titreSemaine } from './vue.ts';

  const auj = $derived(aujourdhui());
  const rapports = $derived(rapportsEnregistres());
  const tout = $derived(historique(rapports, envoisEnregistres()));
  const record = $derived(recordEnvois(etat.envoyes));
  let limite = $state(5);

  // Trois mois d'étagères, jamais avant le début.
  const etageres = $derived.by(() => {
    const courant = periodeDe('mois', auj);
    const precedent = decaler(courant, -1);
    return [decaler(precedent, -1), precedent, courant].filter((p) => p.fin >= etat.premier).map((p) => {
      const mois = moisDe(p.debut);
      const jours = Array.from({ length: joursDuMois(mois) }, (_, i) => `${premierDuMois(mois).slice(0, 8)}${String(i + 1).padStart(2, '0')}`);
      return { mois, jours, envoyes: jours.filter((j) => etat.envoyes.has(j)).length };
    });
  });

  const titre = (e: EntreeHistorique) => (e.vue === 'jour' ? libelleJourLong(e.debut).replace(/ \d{4}$/, '') : e.vue === 'semaine' ? titreSemaine(e.debut) : libelleMois(moisDe(e.debut)));
  const marque = (e: EntreeHistorique) => (e.vue === 'jour' ? String(Number(e.debut.slice(8))) : e.vue === 'semaine' ? 'S' : 'M');
  const sous = (e: EntreeHistorique) => `${e.destinataire ? `${e.destinataire} · ` : ''}envoyé le ${quand(e.le)}`;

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

<Cadre titre="Mes envois." surtitre="Historique" onglets={onglets('historique')}>
  <div class="page">
    <div class="pile">
      <span class="dessous un" aria-hidden="true"></span><span class="dessous deux" aria-hidden="true"></span>
      <div class="total">
        <span class="nombre">{tout.length}</span>
        <span><span class="mot">compte{tout.length > 1 ? 's' : ''}-rendu{tout.length > 1 ? 's' : ''} envoyé{tout.length > 1 ? 's' : ''}</span>
          {#if record}<span class="record">Record : {record} soir{record > 1 ? 's' : ''} d’affilée</span>{/if}</span>
      </div>
    </div>

    {#each etageres as e (e.mois)}
      <div class="etagere" role="img" aria-label="{nomMois(e.mois)} : {e.envoyes} jour{e.envoyes > 1 ? 's' : ''} envoyé{e.envoyes > 1 ? 's' : ''}">
        <span class="nom-mois">{libelleJourCourt(premierDuMois(e.mois)).replace(/^\S+\s/, '')}</span>
        <span class="livres">
          {#each e.jours as j (j)}
            <span class="case" class:parti={etat.envoyes.has(j)} class:manque={!etat.envoyes.has(j) && j >= etat.premier && j < auj} class:futur={j > auj} class:ici={j === auj}></span>
          {/each}
        </span>
      </div>
    {/each}

    {#if !tout.length}
      <p class="discret">Aucun compte-rendu envoyé pour l’instant.</p>
    {:else}
      <ul aria-label="Comptes-rendus envoyés">
        {#each tout.slice(0, limite) as e (e.cle)}
          <li>
            <button type="button" onclick={() => (ouverte = e)}>
              <Fanion w={36} h={50} etat="envoye" texte={marque(e)} taille={18} />
              <span class="corps"><span class="titre">{titre(e)}</span><span class="meta">{sous(e)}</span></span>
              <span class="chevron" aria-hidden="true">›</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
    {#if tout.length > limite}<button type="button" class="plus" onclick={() => (limite += 20)}>Afficher plus</button>{/if}
  </div>

  <Volet ouvert={ouverte != null} onfermer={() => (ouverte = null)} label="Compte-rendu envoyé">
    {#if ouverte}
      {@const e = ouverte}
      <div>
        <h2>{titre(e)}</h2>
        <p class="meta">{sous(e)}</p>
      </div>
      <p class="texte" data-testid="texte-envoye">{texte}</p>
      <div class="actions">
        <button type="button" class="puce" onclick={() => copier(texte)}>Copier</button>
        <button type="button" class="puce fort" onclick={() => envoyer(texte, titre(e))}>Envoyer à nouveau</button>
        {#if e.vue === 'jour'}<button type="button" class="puce" onclick={() => voirLaJournee(e)}>Voir la journée</button>{/if}
      </div>
    {/if}
  </Volet>
</Cadre>

<style>
  .page { display: flex; flex-direction: column; gap: 14px; }
  .pile { position: relative; padding-top: 18px; }
  .dessous { position: absolute; height: 40px; border: 1px solid var(--trait); border-radius: 18px; background: var(--carte-papier); }
  .un { left: 30px; right: 30px; top: 0; }
  .deux { left: 15px; right: 15px; top: 9px; background: var(--cadre); }
  .total { position: relative; display: flex; align-items: center; gap: 20px; min-height: 120px; padding: 8px 24px; border-radius: 20px; background: var(--encre); color: var(--papier); }
  .nombre { font-family: var(--serif); font-size: 72px; line-height: 1; }
  .mot { display: block; font-family: var(--serif); font-size: 22px; line-height: 1.15; }
  .record { display: block; font-size: 13px; margin-top: 6px; }
  .etagere { display: flex; align-items: center; gap: 8px; }
  .nom-mois { flex: none; width: 34px; font-size: 12px; font-weight: 600; color: var(--gris); }
  .livres { flex: 1; display: grid; grid-template-columns: repeat(31, minmax(0, 1fr)); gap: 2px; align-items: center; height: 32px; }
  .case { height: 32px; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%); }
  .parti { background: var(--encre); }
  .manque { background: var(--trait); }
  .futur { height: 4px; clip-path: none; background: var(--trait); }
  .ici { background: var(--rouge); }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  li button { display: flex; align-items: center; gap: 14px; width: 100%; padding: 10px 14px 10px 12px; border: 1px solid var(--trait); border-radius: 16px; background: var(--carte-papier); color: var(--encre); text-align: left; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .titre { font-family: var(--serif); font-size: 19px; font-weight: 500; }
  .meta { margin: 0; font-size: 13px; color: var(--gris); }
  .chevron { color: var(--gris); font-size: 20px; }
  .plus { min-height: 44px; border: 0; background: none; color: var(--gris); font-size: 14px; }
  h2 { font-size: 26px; margin: -6px 0 4px; }
  .texte { margin: 0; padding: 14px 16px; border-radius: 20px 20px 4px 20px; background: var(--cadre); font-size: 14px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .puce { min-height: 44px; border-radius: 22px; }
  .fort { border-color: var(--encre); font-weight: 600; }
</style>
