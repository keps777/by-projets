<script lang="ts">
  // Une journée : les temps sur un cadran de 24 h, ce que j'ai dit, entendu, décidé.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { ajouterJours } from '@core/dates.ts';
  import { nouvelId } from '@core/ids.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ecrireSeance, lignesDu, parJour, retirerSeance, seances } from '../magasin.svelte.ts';
  import { arcs } from '../annee.ts';
  import { duree, pluriel } from '../logique.ts';
  import { point } from '../dessins.ts';
  import { heure, jourCourt, jourEnLettres } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';

  let { jour: demande }: { jour?: string } = $props();
  const auj = $derived(aujourdhui());
  const jour = $derived(demande && /^\d{4}-\d{2}-\d{2}$/.test(demande) && demande <= auj ? demande : auj);
  const secondes = $derived(parJour().get(jour) ?? 0);
  const duJour = $derived(seances().filter((s) => s.jour === jour).sort((a, b) => (a.debut ?? 0) - (b.debut ?? 0)));
  const mercis = $derived(lignesDu(jour).length);
  const demandes = $derived(duJour.reduce((t, s) => t + s.demandes, 0));
  const entendu = $derived(duJour.map((s) => s.entendu).filter(Boolean));
  const obeir = $derived(duJour.map((s) => s.obeir).filter(Boolean));
  const dit = $derived([mercis ? pluriel(mercis, 'merci') : '', demandes ? pluriel(demandes, 'demande') : ''].filter(Boolean).join(' · '));
  const aller = (j: string) => routeur.aller(`/priere/journee/${j}`, true);

  const arc = (de: number, a: number) => {
    const [x0, y0] = point(140, 108, de), [x1, y1] = point(140, 108, a);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A108 108 0 ${a - de > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };

  let aRetirer = $state('');
  let champ = $state<'entendu' | 'obeir' | null>(null);
  let texte = $state('');
  function ouvrir(c: 'entendu' | 'obeir') { champ = c; texte = duJour.findLast((s) => s[c])?.[c] ?? ''; }
  function garder(e: Event) {
    e.preventDefault();
    const c = champ;
    if (!c) return;
    const s = duJour.findLast((x) => x[c]) ?? duJour.at(-1) ?? { id: nouvelId(), jour, debut: null, secondes: 0, moments: {}, mercis: 0, demandes: 0, entendu: '', obeir: '' };
    ecrireSeance({ ...s, [c]: texte.trim() });
    champ = null;
  }
</script>

<Coque titre={jour === auj ? 'Aujourd’hui.' : `${jourEnLettres(jour).split(' ')[0]} ${Number(jour.slice(8))}.`} surtitre={jourCourt(jour)} retour="/priere/parcours"
  action={{ label: 'Relire son psaume', onclick: () => routeur.aller(`/priere/psaumes/${jour}`), desactive: !mercis }} onglets={onglets('parcours')}>
  <div class="nav">
    <button type="button" class="rond" aria-label="Jour précédent" onclick={() => aller(ajouterJours(jour, -1))}>‹</button>
    <button type="button" class="rond" aria-label="Jour suivant" disabled={jour >= auj} onclick={() => aller(ajouterJours(jour, 1))}>›</button>
  </div>
  <div class="cadran">
    <svg viewBox="0 0 280 280" role="img" aria-label="{duree(secondes)} de prière">
      <circle cx="140" cy="140" r="108" fill="none" stroke="var(--trait)" stroke-width="16" />
      {#each Array.from({ length: 24 }, (_, h) => h) as h (h)}
        {@const de = point(140, 92, -90 + h * 15)}
        {@const a = point(140, h % 6 ? 86 : 82, -90 + h * 15)}
        <path d="M{de[0].toFixed(1)} {de[1].toFixed(1)}L{a[0].toFixed(1)} {a[1].toFixed(1)}" stroke="var(--moyen)" />
      {/each}
      {#each arcs(duJour, jour) as x, i (i)}<path d={arc(x.de, x.a)} fill="none" stroke="var(--encre)" stroke-width="16" />{/each}
      {#each [0, 6, 12, 18] as h (h)}
        {@const c = point(140, 131, -90 + h * 15)}
        <text x={c[0].toFixed(1)} y={c[1].toFixed(1)}>{h} h</text>
      {/each}
    </svg>
    <div><b>{Math.round(secondes / 60)}</b><span class="petit">minutes</span></div>
  </div>
  <div class="blocs">
    <div class="carte"><span class="petit">J’ai dit</span><span class="sf">{dit || '—'}</span></div>
    <button type="button" class="carte" onclick={() => ouvrir('entendu')}><span class="petit">J’ai entendu</span><span class="sf">{entendu.join(' · ') || '—'}</span></button>
    <button type="button" class="carte" onclick={() => ouvrir('obeir')}><span class="petit">J’ai décidé d’obéir</span><span class="sf">{obeir.join(' · ') || '—'}</span></button>
  </div>
  {#if duJour.some((s) => s.secondes > 0)}
    <ul aria-label="Les temps de ce jour">
      {#each duJour.filter((s) => s.secondes > 0) as s (s.id)}
        <li>
          <span>{s.debut !== null ? `${heure(s.debut)} · ` : ''}{duree(s.secondes)}</span>
          <button type="button" class="lien gris" onclick={() => { if (aRetirer !== s.id) { aRetirer = s.id; return; } retirerSeance(s); }}>{aRetirer === s.id ? 'Toucher encore pour retirer' : 'Retirer'}</button>
        </li>
      {/each}
    </ul>
  {/if}
  <Volet ouvert={!!champ} onfermer={() => (champ = null)} label={champ === 'obeir' ? 'J’ai décidé d’obéir' : 'J’ai entendu'}>
    <form onsubmit={garder}>
      <h2 class="serif-titre">{champ === 'obeir' ? 'J’ai décidé d’obéir' : 'J’ai entendu'}</h2>
      <input class="ligne-ecrite" aria-label="Le texte" enterkeyhint="done" bind:value={texte} />
      <button type="submit" class="noir">Enregistrer</button>
    </form>
  </Volet>
</Coque>

<style>
  .nav { display: flex; justify-content: space-between; margin-top: -8px; }
  .rond:disabled { opacity: 0.35; }
  .cadran { position: relative; width: 100%; max-width: 270px; margin: -20px auto 0; flex: none; }
  svg { display: block; width: 100%; overflow: visible; }
  text { font-size: 11px; fill: var(--gris); text-anchor: middle; dominant-baseline: middle; }
  .cadran div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  b { font-family: var(--serif); font-weight: 500; font-size: 50px; line-height: 1; }
  .blocs { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; }
  .blocs .sf { display: block; margin-top: 3px; font-size: 21px; overflow-wrap: anywhere; }
  ul { list-style: none; margin: 12px 0 0; padding: 0; }
  li { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--trait); font-size: 14px; }
  form { display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-size: 28px; }
</style>
