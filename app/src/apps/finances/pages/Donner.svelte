<script lang="ts">
  // Donner d'abord : la dîme et l'offrande de la paie, les autres dons, l'année.
  import Coque from '../../commun/Coque.svelte';
  import Anneaux from '../composants/Anneaux.svelte';
  import Montant from '../composants/Montant.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrireDon, idDon, nouveau, supprimerDon } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { dollars, libelleSur, lireMontant, REFUS_NUMERO } from '../logique/argent.ts';
  import { dateLongue, quand } from '../logique/dates.ts';
  import { dimancheSuivant, paiesEntre } from '../logique/paie.ts';
  import { donnePour, enAttente, resteADonner, type Attente } from '../logique/donner.ts';
  import { onglets } from '../onglets.ts';

  const t = $derived(vue.tout);
  const jour = $derived(vue.periode.debut);
  const p = $derived(vue.repartition);
  const annee = $derived(vue.jour.slice(0, 4));
  const deLAnnee = $derived(t.dons.filter((d) => d.jour.startsWith(annee)));
  const somme = (type?: string) => deLAnnee.filter((d) => !type || d.type === type).reduce((s, d) => s + d.cents, 0);
  const donsPar = (type: string) => new Set(t.dons.filter((d) => d.type === type && d.paie).map((d) => d.paie!));
  const lignes = $derived(!p ? [] : ([
    { type: 'dime' as const, nom: 'Dîme', cents: p.dime, le: 'la dîme donnée' },
    { type: 'offrande' as const, nom: 'Offrandes', cents: p.offrande, le: 'l’offrande donnée' }
  ]).map((l) => {
    const don = t.dons.find((d) => d.type === l.type && d.paie === jour);
    const reste = resteADonner(l.cents, donnePour(t.dons, l.type, jour));
    return { ...l, don, reste };
  }).filter((l) => l.cents > 0 || l.don));
  const prochaine = $derived(lignes.find((l) => l.reste > 0));
  const attente = $derived(enAttente(t.paies, t.revenus, t.dons, jour));
  const autres = $derived(t.dons.filter((d) => d.type === 'autre'));

  // Une fiche par paie et par type : compléter un don remplace son montant par le total dû.
  const donner = (type: 'dime' | 'offrande', cents: number) => ecrireDon({ id: idDon(type, jour), type, paie: jour, jour: vue.jour, cents, libelle: '' });
  function regler(a: Attente) {
    ecrireDon({ id: a.cle, type: a.type, paie: a.paie, jour: vue.jour, cents: a.du, libelle: '', ...(a.revenu ? { revenu: a.revenu } : {}) });
  }

  let montant = $state('');
  let libelle = $state('');
  let erreur = $state('');
  function autre(e: SubmitEvent) {
    e.preventDefault();
    const cents = lireMontant(montant);
    if (!cents) { erreur = 'Écris un montant.'; return; }
    if (!libelleSur(libelle)) { erreur = REFUS_NUMERO; return; }
    ecrireDon({ id: nouveau(), type: 'autre', paie: null, jour: vue.jour, cents, libelle: libelle.trim() });
    montant = ''; libelle = ''; erreur = '';
  }
</script>

<Coque titre="Donner d’abord." surtitre={t.reglages ? `Paie du ${dateLongue(jour)}` : 'Donner'} retour="/finances" onglets={onglets('jour')}
  action={p && lignes.length ? (prochaine ? { label: `Marquer ${prochaine.le}`, onclick: () => donner(prochaine.type, prochaine.cents) } : { label: 'Tout est donné pour cette paie', onclick: () => {}, desactive: true }) : null}>
  <Anneaux paies={t.reglages ? paiesEntre(t.reglages.ref, `${annee}-01-01`, `${annee}-12-31`) : []} dime={donsPar('dime')} offrande={donsPar('offrande')} courante={jour} total={dollars(somme())} {annee} />
  <p class="legende"><span><i class="c1"></i>Dîme {dollars(somme('dime'))}</span><span><i class="c2"></i>Offrandes {dollars(somme('offrande'))}</span></p>
  {#if !t.reglages}<a class="carte ligne" href="/finances/reglages"><span class="grand"><b>Enregistrer ma paie</b><span class="petit">La dîme s’en calcule.</span></span><span aria-hidden="true">›</span></a>{/if}
  {#each lignes as l (l.type)}
    {@const fait = !!l.don && !l.reste}
    <button type="button" class="carte ligne" aria-pressed={fait} onclick={() => (fait ? supprimerDon(l.don!.id) : donner(l.type, l.cents))}>
      <span class="rond" class:fait aria-hidden="true">{fait ? '✓' : ''}</span>
      <span class="grand"><b>{l.nom}</b><span class="petit">{fait ? `${l.type === 'offrande' ? 'Données' : 'Donnée'} ${quand(l.don!.jour, vue.jour).toLowerCase()} · toucher pour annuler` : l.don ? `Il reste ${dollars(l.reste)} sur ${dollars(l.cents)}` : `Dimanche ${dateLongue(dimancheSuivant(jour))}`}</span></span>
      <span class="somme">{dollars(fait ? l.don!.cents : l.reste)}</span>
    </button>
  {/each}

  {#if attente.length}
    <h2 class="titre-bloc">En attente</h2>
    {#each attente as a (a.cle)}
      <button type="button" class="carte ligne" onclick={() => regler(a)}>
        <span class="rond" aria-hidden="true"></span>
        <span class="grand"><b>{a.nom}</b><span class="petit">{a.paie ? 'Paie du' : 'Reçu le'} {dateLongue(a.jour)} · toucher quand c’est donné</span></span>
        <span class="somme">{dollars(a.reste)}</span>
      </button>
    {/each}
  {/if}

  <h2 class="titre-bloc">Autre don</h2>
  <form onsubmit={autre}>
    <Montant libelle="Montant du don" bind:valeur={montant} />
    <label class="bloc"><span>Pour quoi ? (facultatif)</span><input class="champ" bind:value={libelle} maxlength="60" /></label>
    {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
    <button type="submit" class="puce">Noter ce don</button>
  </form>
  {#each autres as d (d.id)}
    <div class="carte ligne autre">
      <span class="grand"><b>{d.libelle || 'Don'}</b><span class="petit">{dateLongue(d.jour)} {d.jour.slice(0, 4)}</span></span>
      <span class="somme">{dollars(d.cents)}</span>
      <Supprimer libelle="✕" onconfirme={() => supprimerDon(d.id)} />
    </div>
  {/each}
</Coque>

<style>
  .legende { display: flex; justify-content: center; gap: 20px; font-size: 13px; color: var(--gris); }
  .legende i { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 6px; }
  .c1 { background: var(--encre); }
  .c2 { background: var(--sombre); }
  .rond { flex: none; width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--rouge); box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-weight: 700; }
  .rond.fait { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .autre { margin-top: 12px; }
</style>
