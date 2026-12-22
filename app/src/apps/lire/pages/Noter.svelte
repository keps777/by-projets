<script lang="ts">
  // Garder une pensée : son type, ses mots sur une carte, son livre, sa page, son fil.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Carte from '../composants/Carte.svelte';
  import ChoixFil from '../composants/ChoixFil.svelte';
  import { ajouterNoteLecture, lecture } from '../depot.ts';
  import { TYPES, type TypeNote } from '../logique.ts';
  import { filsDe } from '../vues.ts';
  import { SIGNES } from '../signes.ts';
  import { seance } from '../seance.svelte.ts';

  const l = $derived(lecture());
  const etat = seance.etat;
  const demande = routeur.params.get('type') as TypeNote | null;
  const depart = lecture();
  const demandeLivre = etat?.livre ?? routeur.params.get('livre') ?? '';
  const b = depart.livres.find((x) => x.id === demandeLivre);
  const dejaNotees = depart.notes.filter((n) => etat?.notes.includes(n.id)).map((n) => n.page ?? 0);
  const pageDepart = Number(routeur.params.get('page')) || (b ? Math.max(b.page, ...dejaNotees) : 0);

  let type = $state<TypeNote>(TYPES.some((t) => t.id === demande) ? demande! : 'citation');
  let texte = $state('');
  let livre = $state(b?.id ?? '');
  let page = $state(pageDepart ? String(pageDepart) : '');
  let fil = $state('');
  const repli = etat ? '/lire/seance' : '/lire';

  function garder() {
    if (!texte.trim()) return;
    const n = parseInt(page, 10);
    const id = ajouterNoteLecture({ livre: livre || null, type, texte, page: n > 0 ? n : null, fil }, aujourdhui());
    if (id && etat && livre === etat.livre) seance.noter(id);
    dire('Note gardée');
    routeur.retour(repli);
  }
</script>

<Coque titre="Garde-la." retour={repli} action={{ label: 'Garder', onclick: garder, desactive: !texte.trim() }} ruban={false}>
  <div class="l-pilules" role="group" aria-label="Type de note">
    {#each TYPES as t (t.id)}<button type="button" class="l-pilule" aria-pressed={type === t.id} onclick={() => (type = t.id)}>{t.nom}</button>{/each}
  </div>

  <div class="pile">
    <div class="carte">
      <span class="signet-carte" aria-hidden="true"></span>
      <span class="signe" aria-hidden="true">{SIGNES[type]}</span>
      <textarea bind:value={texte} aria-label="Texte de la note" placeholder={TYPES.find((t) => t.id === type)?.invite}></textarea>
      <div class="bas">
        <select bind:value={livre} aria-label="Livre de la note" disabled={!!etat}>
          <option value="">Note libre</option>
          {#each l.livres as x (x.id)}<option value={x.id}>{x.titre}</option>{/each}
        </select>
        <label class="page">p. <input inputmode="numeric" bind:value={page} aria-label="Page de la note" /></label>
      </div>
    </div>
  </div>

  <div class="bloc"><ChoixFil fils={filsDe(l.notes).map((f) => f.nom)} bind:valeur={fil} /></div>
  <div class="bloc"><Carte signe="↻" sur="Relecture espacée" titre="Revient demain" /></div>
</Coque>

<style>
  .pile { margin-top: 20px; position: relative; padding-bottom: 20px; }
  .pile::before, .pile::after { content: ''; position: absolute; border: 1px solid var(--trait); background: var(--cadre); border-radius: 12px; height: 40px; }
  .pile::before { left: 24px; right: 24px; bottom: 0; }
  .pile::after { left: 12px; right: 12px; bottom: 10px; }
  .carte { position: relative; z-index: 1; display: flex; flex-direction: column; min-height: min(372px, 38dvh); padding: 20px 28px 18px; background: var(--trait); border: 1px solid var(--milieu); border-radius: 14px; }
  .signet-carte { position: absolute; top: -1px; right: 90px; width: 26px; height: 66px; background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%); }
  .signe { font-family: var(--serif); font-size: 56px; line-height: 1; color: var(--gris); }
  textarea { flex: 1; min-height: 130px; border: 0; background: none; resize: none; padding: 6px 0; font-family: var(--serif); font-size: 26px; line-height: 1.4; color: var(--encre); }
  .bas { display: flex; align-items: center; gap: 12px; border-top: 1px solid var(--milieu); padding-top: 12px; }
  select { flex: 1; min-width: 0; min-height: 40px; border: 0; background: none; color: var(--gris); font-size: 14px; text-overflow: ellipsis; }
  .page { display: flex; align-items: center; gap: 4px; min-height: 36px; padding: 0 14px; border-radius: 18px; background: var(--encre); color: var(--papier); font-size: 14px; font-weight: 700; }
  .page input { width: 42px; border: 0; background: none; color: inherit; font: inherit; padding: 0; }
</style>
