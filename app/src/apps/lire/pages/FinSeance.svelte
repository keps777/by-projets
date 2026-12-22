<script lang="ts">
  // Fin de séance : jusqu'où ? La page atteinte (au moins la dernière page notée), le temps, un pas à vivre.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import type { LivreVu, NoteVue } from '../depot.ts';
  import { duree } from '../logique.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre } from '../choix.ts';

  let { livre, notes, secondes, onsortie }: { livre: LivreVu; notes: NoteVue[]; secondes: number; onsortie: (sorti: boolean) => void } = $props();

  let page = $state<string | null>(null);
  let minutes = $state<string | null>(null);
  let pas = $state('');
  // Le livre est figé à l'ouverture : la séance s'efface dès qu'elle est enregistrée, avant que l'écran parte.
  // svelte-ignore state_referenced_locally
  const { id, titre, total, page: depart } = livre;
  const proposee = $derived(Math.max(depart, ...notes.map((n) => n.page ?? 0)));
  const borne = (n: number) => Math.max(depart, total ? Math.min(n, total) : n);
  const saisie = $derived(page ?? String(proposee));
  const atteinte = $derived(borne(parseInt(saisie, 10) || depart));
  const minutesDites = $derived(minutes ?? String(Math.round(secondes / 60)));
  const temps = $derived(minutes === null ? secondes : Math.max(0, Math.min(6000, parseInt(minutes, 10) || 0)) * 60);
  const ajuster = (d: number) => (page = String(borne(atteinte + d)));
  const signet = $derived(total ? 30 + (atteinte / total) * 156 : null);

  function terminer() {
    const pages = atteinte - depart;
    onsortie(true);
    if (!seance.enregistrer({ secondes: temps, pages, page: atteinte, pas })) { onsortie(false); dire('Rattache d’abord le point CL à un projet (Réglages)'); return; }
    choisirLivre(null);
    const fini = !!total && atteinte >= total;
    dire(fini ? 'Livre terminé. Fais sa synthèse.' : temps || pages ? `Au point CL : ${[pages ? `+${pages} p` : '', temps ? duree(temps) : ''].filter(Boolean).join(' · ')}` : 'Rien à enregistrer');
    routeur.aller(`/lire/livre/${id}`, true);
  }
</script>

<Coque titre="Jusqu’où ?" surtitre={titre} action={{ label: 'C’est ma page', onclick: terminer }} ruban={false}>
  <div class="pas page">
    <button type="button" aria-label="Une page de moins" onclick={() => ajuster(-1)}>−</button>
    <input inputmode="numeric" value={saisie} oninput={(e) => (page = e.currentTarget.value.replace(/\D/g, ''))} onblur={() => (page = String(atteinte))} onfocus={(e) => e.currentTarget.select()} aria-label="Page atteinte" />
    <button type="button" aria-label="Une page de plus" onclick={() => ajuster(1)}>+</button>
  </div>

  <svg viewBox="0 0 384 208" aria-hidden="true">
    <path class="tranche" d="M20 22l26 -16h326l-26 16z" />
    <rect class="bloc-livre" x="20" y="22" width="326" height="168" />
    <path class="tranche" d="M346 22l26 -16v168l-26 16z" />
    {#each Array(41) as _, i (i)}<path class="feuillet" class:avant={26 + i * 4 <= (signet ?? 186)} d="M24 {26 + i * 4}H342" />{/each}
    <rect class="plat" x="12" y="10" width="342" height="12" rx="3" />
    <rect class="plat" x="12" y="190" width="342" height="12" rx="3" />
    {#if signet !== null}<path class="rouge" d="M12 {signet - 8}H372l-12 8l12 8H12z" />{/if}
  </svg>

  <div class="l-trio">
    <div><b>+{atteinte - depart}</b><small>{atteinte - depart > 1 ? 'pages' : 'page'}</small></div>
    <label>
      <input inputmode="numeric" value={minutesDites} oninput={(e) => (minutes = e.currentTarget.value.replace(/\D/g, ''))} onfocus={(e) => e.currentTarget.select()} aria-label="Temps lu (minutes)" />
      <small aria-hidden="true">minutes ✎</small>
    </label>
    <div><b>{total ? Math.max(0, total - atteinte) : '·'}</b><small>restantes</small></div>
  </div>
  <p class="discret centre">Tu étais à la page {depart}{total ? ` sur ${total}` : ''}{total && atteinte >= total ? ' · tu as fini le livre' : ''}.</p>

  <label class="vivre">
    <span class="l-sur">Un pas à vivre</span>
    <input bind:value={pas} placeholder="Ce que je vais faire (facultatif)" />
  </label>
  <button type="button" class="lien" onclick={() => seance.reprendre()}>Reprendre la lecture</button>
</Coque>

<style>
  .page input { font-size: clamp(72px, 28cqw, 120px); line-height: 1; }
  .page { container-type: inline-size; }
  svg { display: block; width: 100%; max-height: 24dvh; margin: 10px 0 18px; }
  .tranche { fill: var(--cadre); stroke: var(--milieu); }
  .bloc-livre { fill: var(--carte-papier); stroke: var(--milieu); }
  .feuillet { stroke: var(--trait); stroke-width: 1.4; }
  .feuillet.avant { stroke: var(--milieu); }
  .plat { fill: var(--trait); stroke: var(--gris); }
  .rouge { fill: var(--rouge); }
  .l-trio input { width: 100%; box-sizing: border-box; border: 0; background: none; padding: 0; text-align: center; font-family: var(--serif); font-size: 32px; line-height: 1.15; color: var(--encre); }
  .centre { text-align: center; font-size: 12px; margin: 8px 0; }
  .vivre { display: flex; flex-direction: column; gap: 6px; padding: 16px 20px; background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 14px; }
  .vivre input { border: 0; border-bottom: 1px solid var(--milieu); background: none; padding: 4px 0 8px; font-family: var(--serif); font-size: 21px; color: var(--encre); }
  .vivre input::placeholder { font-size: 17px; }
</style>
