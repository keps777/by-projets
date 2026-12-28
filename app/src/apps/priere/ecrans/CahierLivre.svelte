<script lang="ts">
  // Un cahier ouvert : sa couverture, sa table des matières, une page par miracle ou par grâce (spec §22).
  // L'éditeur, le lieu et la date, la lecture et le PDF sont ceux du Carnet de Luther Life (§18).
  import Coque from '../../commun/Coque.svelte';
  import Couverture from '../composants/Couverture.svelte';
  import EditeurRiche from '../../../screens/carnet/EditeurRiche.svelte';
  import VoletSignature from '../../../screens/carnet/VoletSignature.svelte';
  import VoletPdf from '../../../screens/fil/VoletPdf.svelte';
  import { documentLivre, imagesDuLivre, nomFichierLivre } from '../../../screens/carnet/pdf-livre.ts';
  import { estVide, texteVersHtml } from '../../../screens/carnet/riche.ts';
  import { ajouterChapitre, assurerLivre, dateDuJour, dateValide, historique, modifierChapitre, retenir, signatureDe, supprimerChapitre, texteSignature, titreChapitre, type Signature } from '../../../data/actions/livres.ts';
  import { profil } from '../../../data/requetes.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { compte, livreDe, THEME_CAHIERS, type Cahier } from '../cahiers.ts';
  import { onglets } from '../onglets.ts';

  let { cahier }: { cahier: Cahier } = $props();

  const livre = $derived(livreDe(cahier));
  const titre = $derived(livre?.titre ?? cahier.titre);
  const pages = $derived(livre?.arbre.filter((x) => !x.conteneur).map((x) => x.note) ?? []);

  let ed = $state<{ id: string | null; html: string } | null>(null);
  let attente = $state<string | null>(null);
  let sig = $state<Signature>({ c: '', l: '', d: '' });
  let histo = $state<Record<keyof Signature, string[]>>({ c: [], l: [], d: [] });
  const nouvelle = () => (ed = { id: null, html: '<h1><br></h1><p><br></p>' });

  /** L'éditeur rend la page ; on demande ensuite le lieu et la date. */
  function enregistrer(html: string) {
    if (!ed) return;
    if (estVide(html)) { dire('La page est vide'); return; }
    const page = ed.id ? pages.find((p) => p.id === ed!.id) : undefined;
    sig = (page && signatureDe(page)) || { c: '', l: historique('l')[0] ?? '', d: dateDuJour() };
    histo = { c: historique('c'), l: historique('l'), d: [dateDuJour(), ...historique('d').filter((x) => x !== dateDuJour())] };
    attente = html;
  }
  function valider() {
    if (attente === null || !ed) return;
    if (!dateValide(sig.d)) { dire('La date doit donner au moins l’année (ex. 2026 ou 21/08/26)'); return; }
    retenir(sig);
    const g = { c: sig.c.trim(), l: sig.l.trim(), d: sig.d.trim() };
    const page = ed.id ? pages.find((p) => p.id === ed!.id) : undefined;
    if (page) modifierChapitre(cahier.id, page, attente, g);
    else { assurerLivre(cahier.id, cahier.titre, cahier.couleur, THEME_CAHIERS); ajouterChapitre(cahier.id, attente, g); }
    attente = null; ed = null; dire('Page enregistrée');
  }
  function supprimer() {
    const page = pages.find((p) => p.id === ed?.id);
    if (page && livre) supprimerChapitre(cahier.id, page, livre.chapitres);
    ed = null;
  }

  let pdf = $state<File | null>(null), pdfSombre = $state(false), pdfEnCours = $state(false);
  async function exporter(sombre = false) {
    if (!livre || pdfEnCours) return;
    pdfEnCours = true; pdfSombre = sombre;
    try {
      const auteur = profil()?.nom_rapport?.trim() || profil()?.prenom?.trim() || '';
      const doc = { ...documentLivre(livre, new Date().toLocaleString('fr-CA', { dateStyle: 'long', timeStyle: 'short' }), auteur), mot: [cahier.mot, cahier.mots] as [string, string] };
      const [{ genererPdfLivre }, { chargerImagesParId }] = await Promise.all([import('../../../screens/carnet/pdf-livre-fichier.ts'), import('../../../screens/fil/pdf-journee-fichier.ts')]);
      pdf = new File([await genererPdfLivre(doc, await chargerImagesParId(imagesDuLivre(doc)), sombre)], nomFichierLivre(livre.titre), { type: 'application/pdf' });
    } catch { dire('PDF indisponible sur cet appareil'); }
    finally { pdfEnCours = false; }
  }
</script>

<Coque {titre} surtitre={cahier.invite} retour="/priere/cahier" onglets={onglets('cahier')}
  action={{ label: cahier.nouveau, onclick: nouvelle }}
  secondaire={pages.length ? { label: 'Lire le cahier', onclick: () => routeur.aller(`/priere/lecture?livre=${cahier.id}&lire=1`) } : null}>
  <div class="tete">
    <span class="couverture"><Couverture {titre} couleur={livre?.couleur ?? cahier.couleur} petite /></span>
    <div>
      <p class="sf nombre">{compte(cahier, pages.length)}</p>
      {#if pages.length}<button type="button" class="lien" disabled={pdfEnCours} onclick={() => exporter(false)}>{pdfEnCours ? 'PDF en préparation…' : 'Exporter en PDF'}</button>{/if}
    </div>
  </div>

  {#if pages.length}
    <ol aria-label="Table des matières">
      {#each pages as p, i (p.id)}
        {@const g = signatureDe(p)}
        <li>
          <button type="button" onclick={() => (ed = { id: p.id, html: p.contenu ?? texteVersHtml(p.texte) })}>
            <span class="num">{i + 1}</span>
            <span class="corps"><span class="sf">{titreChapitre(p)}</span>{#if g && texteSignature(g)}<small>{texteSignature(g)}</small>{/if}</span>
          </button>
        </li>
      {/each}
    </ol>
  {:else}
    <p class="vide sf centre">La première page t’attend.</p>
  {/if}
</Coque>

<VoletSignature ouvert={attente !== null} bind:sig {histo} bouton="Enregistrer la page" onvalider={valider} onfermer={() => (attente = null)} />
<VoletPdf fichier={pdf} titre="Mon cahier en PDF" onfermer={() => (pdf = null)} fondLibelle={pdfSombre ? 'Refaire avec le fond blanc' : 'Refaire avec le fond sombre'} onfond={() => exporter(!pdfSombre)} />
<EditeurRiche livre ouvert={ed !== null} curseurBloc={ed?.id ? -1 : 0} html={ed?.html ?? ''} titre={ed?.id ? 'Modifier la page' : cahier.nouveau}
  onenregistrer={enregistrer} onfermer={() => (ed = null)} onsupprimer={ed?.id ? supprimer : undefined} />

<style>
  .tete { flex: none; display: flex; align-items: center; gap: 18px; margin-bottom: 18px; }
  .couverture { flex: none; width: 92px; }
  .nombre { margin: 0; font-size: 26px; }
  ol { list-style: none; margin: 0; padding: 0; flex: none; border-top: 1px solid var(--trait); }
  li { border-bottom: 1px solid var(--trait); }
  li button { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 64px; padding: 10px 0; border: 0; background: none; color: var(--encre); text-align: left; }
  .num { flex: none; width: 30px; font-family: var(--serif); font-size: 22px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .corps { display: flex; flex-direction: column; min-width: 0; }
  .corps .sf { font-size: 20px; overflow-wrap: anywhere; }
  small { font-size: 12px; color: var(--gris); }
  .vide { margin: 30px 0; font-size: 22px; color: var(--gris); }
</style>
