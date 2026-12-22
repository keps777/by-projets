<script lang="ts">
  // Le rapport en 60 secondes : trois nombres, une humeur, une chose à retenir (spec §33).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Dessin from '../composants/Dessin.svelte';
  import Introuvable from './Introuvable.svelte';
  import { minutesProposees, nombresDe, terminee } from '../logique.ts';
  import type { Humeur } from '../modele.ts';
  import { action, enregistrerRapport, enregistrerTemoignage, pointsRelies, temoignages } from '../depot.ts';

  let { id }: { id: string } = $props();
  const base = $derived(`/actions/action/${id}`);
  // La page est recréée à chaque action : on lit la fiche une fois pour remplir le formulaire.
  const depart = (() => action(id))();
  const r = depart?.rapport ?? null;
  const temoignage = depart ? temoignages().find((t) => t.action === depart.id) : undefined;
  const n = depart ? nombresDe(depart) : { conversations: 0, decisions: 0, contacts: 0 };
  const seul = !depart?.equipe.length;

  let conversations = $state<number | null>(n.conversations), decisions = $state<number | null>(n.decisions), contacts = $state<number | null>(n.contacts);
  let humeur = $state<Humeur | null>(r?.humeur ?? null);
  let retenir = $state(r?.retenir ?? '');
  let garder = $state(!!temoignage), partage = $state(temoignage?.partage ?? false);
  let compter = $state(r?.compter ?? true);
  let minutes = $state<number | null>(r?.minutes ?? (depart ? minutesProposees(depart, Date.now()) : 0));
  let personnes = $state<number | null>(r?.personnes ?? (seul ? n.conversations : 0));
  let ames = $state<number | null>(r?.ames ?? 0);

  let secondes = $state(0);
  $effect(() => {
    const t = setInterval(() => { if (secondes < 60) secondes++; }, 1000);
    return () => clearInterval(t);
  });

  const a = $derived(action(id));
  const entier = (v: number | null) => Math.max(0, Math.round(Number(v) || 0));
  const HUMEURS: [Humeur, string, string][] = [['difficile', 'nuage', 'Difficile'], ['bien', 'eclaircie', 'Bien'], ['joyeux', 'soleil', 'Joyeux']];

  function enregistrer() {
    if (!a) return;
    enregistrerRapport(id, { conversations: entier(conversations), decisions: entier(decisions), contacts: entier(contacts) },
      { le: r?.le ?? aujourdhui(), humeur, retenir, compter, minutes: entier(minutes), personnes: entier(personnes), ames: entier(ames) });
    if (garder && retenir.trim()) enregistrerTemoignage({ id: temoignage?.id, jour: action(id)!.jour, lieu: a.lieu, texte: retenir, partage, action: id });
    dire('Rapport enregistré');
    routeur.retour(base);
  }
</script>

{#if !a}<Introuvable />
{:else}
  <Coque titre="Ton rapport" surtitre="{a.nom}{terminee(a) ? ' · terminé' : ''}" retour={base} action={{ label: 'Enregistrer', onclick: enregistrer }}>
    <div class="pile">
      <div class="minuteur" role="timer" aria-label="{secondes} secondes sur 60">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="90" class="fond" />
          <circle cx="100" cy="100" r="90" class="passe" stroke-dasharray="{(secondes / 60) * 565.5} 565.5" transform="rotate(-90 100 100)" />
          <circle cx={100 + 90 * Math.sin((secondes / 60) * 2 * Math.PI)} cy={100 - 90 * Math.cos((secondes / 60) * 2 * Math.PI)} r="9" class="ici" />
        </svg>
        <p><b>{secondes} s</b><small>sur 60</small></p>
      </div>
      <div class="trois">
        <label class="carte-bloc"><input type="number" inputmode="numeric" min="0" bind:value={conversations} /><span>conversations</span></label>
        <label class="carte-bloc"><input type="number" inputmode="numeric" min="0" bind:value={decisions} /><span>décisions</span></label>
        <label class="carte-bloc"><input type="number" inputmode="numeric" min="0" bind:value={contacts} /><span>contacts</span></label>
      </div>
      <div class="trois" role="group" aria-label="Comment c’était">
        {#each HUMEURS as [h, i, nom] (h)}
          <button type="button" class="humeur" aria-pressed={humeur === h} onclick={() => (humeur = humeur === h ? null : h)}><Dessin nom={i} taille={28} /><span>{nom}</span></button>
        {/each}
      </div>
      <label class="carte-bloc retenir"><span class="rubrique">À retenir</span><textarea bind:value={retenir} rows="2" maxlength="600" placeholder="Une chose à ne pas oublier, sans nom."></textarea></label>
      {#if retenir.trim()}
        <label class="coche-ligne"><input type="checkbox" bind:checked={garder} /><span>{temoignage ? 'Mettre à jour le témoignage du cahier' : 'En faire un témoignage au cahier'}</span></label>
        {#if garder}<label class="coche-ligne"><input type="checkbox" bind:checked={partage} /><span>La personne accepte que ce soit partagé</span></label>{/if}
      {/if}

      <div class="carte-bloc">
        <label class="coche-ligne"><input type="checkbox" bind:checked={compter} /><span>Dans mon rapport (Évangélisation)</span></label>
        {#if compter}
          {#if !pointsRelies()}<p class="petit">Aucun point EVANG relié à un projet : rien ne sera compté.</p>{/if}
          <div class="trois champs">
            <label><span class="petit">Minutes</span><input class="champ" type="number" inputmode="numeric" min="0" bind:value={minutes} /></label>
            <label><span class="petit">Personnes à qui j’ai parlé</span><input class="champ" type="number" inputmode="numeric" min="0" bind:value={personnes} /></label>
            <label><span class="petit">Âmes (si pas dans Winning)</span><input class="champ" type="number" inputmode="numeric" min="0" bind:value={ames} /></label>
          </div>
        {/if}
      </div>
    </div>
  </Coque>
{/if}

<style>
  .minuteur { position: relative; width: 190px; height: 190px; margin: -6px auto 4px; }
  svg { width: 100%; height: 100%; }
  .fond { fill: none; stroke: var(--cadre); stroke-width: 12; }
  .passe { fill: none; stroke: var(--encre); stroke-width: 12; }
  .ici { fill: var(--rouge); }
  .minuteur p { position: absolute; inset: 0; margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .minuteur b { font-family: var(--serif); font-weight: 500; font-size: 44px; }
  .minuteur small { font-size: 13px; color: var(--gris); }
  .trois { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .trois .carte-bloc { display: flex; flex-direction: column; align-items: center; padding: 10px 6px; }
  .trois .carte-bloc input { width: 100%; border: 0; background: none; text-align: center; color: var(--encre); font-family: var(--serif); font-size: 42px; padding: 0; }
  .trois .carte-bloc span { font-size: 12px; color: var(--gris); }
  .humeur { min-height: 76px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border: 1px solid var(--trait); border-radius: 16px; background: var(--carte-papier); color: var(--encre); font-size: 13px; font-weight: 600; }
  .humeur[aria-pressed='true'] { background: var(--encre); color: var(--papier); border-color: var(--encre); }
  .retenir textarea { display: block; width: 100%; box-sizing: border-box; margin-top: 8px; border: 0; background: none; color: var(--encre); font-family: var(--serif); font-size: 19px; resize: vertical; padding: 0; }
  .champs { align-items: end; margin-top: 4px; }
  .champs label { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .champs .champ { padding: 10px 8px; text-align: center; }
</style>
