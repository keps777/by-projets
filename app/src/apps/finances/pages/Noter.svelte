<script lang="ts">
  // Noter une dépense : le montant au clavier, l'enveloppe, c'est fait. Avec un identifiant : corriger.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Cylindre from '../composants/Cylindre.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrireDepense, nouveau, supprimerDepense } from '../depot.ts';
  import { annulation, brouillon, vue } from '../etat.svelte.ts';
  import { auDollar, champ, chiffres, dollars, libelleSur, lireMontant, REFUS_NUMERO } from '../logique/argent.ts';
  import { raccourcis, type Raccourci } from '../logique/budget.ts';

  let { id = '' }: { id?: string } = $props();
  // Valeurs de départ, lues une fois (la page est recréée quand l'adresse change).
  const depart = () => vue.tout.depenses.find((d) => d.id === id);
  const existante = depart();
  const dernier = [...vue.tout.depenses].sort((a, b) => b.ts - a.ts)[0];
  const sansEspaces = (c: number) => champ(c).replace(/ /g, '');
  let saisie = $state(sansEspaces(existante?.cents ?? brouillon.cents));
  let env = $state<string | null>(existante ? existante.env : brouillon.env ?? dernier?.env ?? vue.tout.enveloppes[0]?.id ?? null);
  let libelle = $state(existante?.libelle ?? '');
  let date = $state(existante?.jour ?? vue.jour);
  let autreJour = $state(false);
  brouillon.cents = 0; brouillon.env = null;

  const cents = $derived(lireMontant(saisie) ?? 0);
  const touches = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'];
  const frequentes = $derived(raccourcis(vue.tout.depenses));
  const refus = $derived(!libelleSur(libelle));
  const hier = $derived(ajouterJours(vue.jour, -1));
  const nom = (f: Raccourci) => f.libelle || vue.tout.enveloppes.find((e) => e.id === f.env)?.nom || 'Dépense';

  function taper(t: string) {
    if (t === '⌫') saisie = saisie.slice(0, -1);
    else if (t === ',') { if (!saisie.includes(',')) saisie = (saisie || '0') + ','; }
    else if (!/,\d\d$/.test(saisie) && (saisie.includes(',') || saisie.length < 6)) saisie = (saisie === '0' ? '' : saisie) + t;
  }
  function clavier(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey) return;
    if (/^\d$/.test(e.key)) taper(e.key);
    else if (e.key === ',' || e.key === '.') taper(',');
    else if (e.key === 'Backspace') taper('⌫');
    else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) garder();
  }
  // Le reste de l'enveloppe une fois ce montant noté.
  const resteApres = (pid: string, reste: number) => reste - (pid === env ? cents - (existante?.env === pid ? existante.cents : 0) : existante?.env === pid ? -existante.cents : 0);

  function garder() {
    if (!cents || refus) return;
    const nid = existante?.id ?? nouveau();
    ecrireDepense({ id: nid, jour: date || vue.jour, cents, env, libelle: libelle.trim(), ts: existante?.ts ?? Date.now() });
    if (existante) dire('Dépense corrigée');
    else annulation.proposer(`Noté : ${dollars(cents)}`, () => supprimerDepense(nid));
    routeur.retour(existante ? '/finances/cahier' : '/finances');
  }
  function supprimer() {
    if (!existante) return;
    const copie = { ...existante };
    supprimerDepense(copie.id);
    annulation.proposer('Dépense supprimée', () => ecrireDepense(copie));
    routeur.retour('/finances/cahier');
  }
</script>

<svelte:window onkeydown={clavier} />

<Coque titre={`${saisie || '0'}\u00a0$`} surtitre={existante ? 'Corriger la dépense' : 'Noter une dépense'} retour={existante ? '/finances/cahier' : '/finances'}
  action={{ label: 'Enregistrer', onclick: garder, desactive: !cents || refus }}>
  {#if vue.tout.enveloppes.length}
    <div class="poches" role="group" aria-label="Enveloppe">
      {#each vue.bilan.poches as p (p.id)}
        {@const reste = resteApres(p.id, p.reste)}
        <button type="button" class="poche" aria-pressed={env === p.id} onclick={() => (env = p.id)}>
          <Cylindre part={p.prevu > 0 ? reste / p.prevu : 0} />
          <b>{p.nom}</b>
          <span class="petit">{reste >= 0 ? dollars(auDollar(reste)) : `dépassé de ${chiffres(-reste)} $`}</span>
        </button>
      {/each}
    </div>
  {/if}
  {#if !existante && frequentes.length}
    <div class="raccourcis">
      {#each frequentes as f (f.libelle + f.cents + f.env)}
        <button type="button" class="puce" onclick={() => { saisie = sansEspaces(f.cents); env = f.env; libelle = f.libelle; }}>{nom(f)} <span>{chiffres(f.cents)}</span></button>
      {/each}
    </div>
  {/if}
  <div class="pave">
    {#each touches as t (t)}
      <button type="button" aria-label={t === '⌫' ? 'Effacer' : t === ',' ? 'Virgule' : t} onclick={() => taper(t)}>{t}</button>
    {/each}
  </div>
  <div class="choix" role="group" aria-label="Jour">
    <button type="button" class="puce" aria-pressed={!autreJour && date === vue.jour} onclick={() => { date = vue.jour; autreJour = false; }}>Aujourd’hui</button>
    <button type="button" class="puce" aria-pressed={!autreJour && date === hier} onclick={() => { date = hier; autreJour = false; }}>Hier</button>
    <button type="button" class="puce" aria-pressed={autreJour || (date !== vue.jour && date !== hier)} onclick={() => (autreJour = true)}>Autre jour</button>
  </div>
  {#if autreJour || (date !== vue.jour && date !== hier)}
    <label class="bloc"><span>Date</span><input class="champ" type="date" max={vue.jour} bind:value={date} /></label>
  {/if}
  <label class="bloc"><span>Pour quoi ? (facultatif)</span><input class="champ" bind:value={libelle} maxlength="60" autocomplete="off" /></label>
  {#if refus}<p class="alerte" role="alert">{REFUS_NUMERO}</p>{/if}
  {#if existante}
    <Supprimer libelle="Supprimer la dépense" onconfirme={supprimer} />
  {:else if id}
    <p class="vide">Cette dépense n’existe plus.</p>
  {/if}
</Coque>

<style>
  .poches { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
  .poche { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 4px; border-radius: 16px; border: 2px solid var(--trait); background: var(--carte-papier); color: var(--encre); font-size: 14px; }
  .poche b { overflow-wrap: anywhere; }
  .poche .petit { margin: 0; }
  .poche[aria-pressed='true'] { border-color: var(--encre); }
  .raccourcis { display: flex; gap: 8px; margin-bottom: 14px; overflow-x: auto; }
  .raccourcis button { flex: 1; min-height: 44px; white-space: nowrap; }
  .raccourcis span { color: var(--gris); }
  .pave { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 10px; margin-bottom: 18px; }
  .pave button { height: 56px; border-radius: 16px; border: 1px solid var(--trait); background: var(--carte-papier); box-shadow: 0 5px 0 var(--cadre); color: var(--encre); font-size: 30px; font-family: var(--serif); }
</style>
