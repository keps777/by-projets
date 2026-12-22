<script lang="ts">
  // Relecture espacée : une note à la fois ; ce que je retiens revient de moins en moins souvent.
  import Coque from '../../commun/Coque.svelte';
  import { ajouterJours } from '@core/dates.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { lecture, majFicheLivre, majNote, titreDe } from '../depot.ts';
  import { aRelire, enFinDePhrase, jourDit, nomDuType, relue } from '../logique.ts';

  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const file = $derived([
    ...aRelire(l.notes, auj).map((n) => ({ cle: n.id, rubrique: nomDuType(n.type), texte: n.texte, source: `${titreDe(l, n.livre)}${n.page ? `, p. ${n.page}` : ''}`, note: n, livre: null })),
    ...l.livres.filter((b) => b.fiche.synthese?.prochain && b.fiche.synthese.prochain <= auj).map((b) => ({ cle: `s:${b.id}`, rubrique: 'Synthèse', texte: [b.fiche.synthese!.phrase, ...b.fiche.synthese!.idees.filter(Boolean)].filter(Boolean).join('\n\n'), source: b.titre, note: null, livre: b }))
  ]);
  const item = $derived(file[0]);
  const prochaine = $derived(l.notes.map((n) => n.prochain).filter((p) => p > auj).sort()[0]);

  function repondre(su: boolean) {
    if (!item) return;
    if (item.note) majNote(item.note, relue(item.note, su, auj));
    else if (item.livre) {
      const s = item.livre.fiche.synthese!;
      const r = relue({ rang: su ? Math.max(s.rang, 3) : 0, prochain: auj }, su, auj);
      majFicheLivre(item.livre.id, { synthese: { ...s, rang: r.rang, prochain: su ? r.prochain : ajouterJours(auj, 1) } });
    }
  }
  function vecu() {
    if (!item?.note) return;
    majNote(item.note, { ...relue(item.note, true, auj), vecu: auj });
  }
</script>

<Coque titre="Relis." surtitre={file.length ? `${file.length} à relire` : 'Relecture'} retour="/lire/carnet" ruban={false}
  secondaire={item ? { label: 'Revoir demain', onclick: () => repondre(false) } : null}
  action={item ? { label: 'Je m’en souviens', onclick: () => repondre(true) } : { label: 'Retour au carnet', onclick: () => routeur.retour('/lire/carnet') }}>
  {#if item}
    {#key item.cle}
      <article>
        <p class="rubrique">{item.rubrique}</p>
        <p class="texte">{item.texte}</p>
        <p class="discret">{item.source}</p>
        {#if item.note?.type === 'vivre' && !item.note.vecu}<button type="button" class="lien" onclick={vecu}>Je l’ai vécu</button>{/if}
      </article>
    {/key}
  {:else}
    <p class="discret">Rien à relire aujourd’hui.{prochaine ? enFinDePhrase(` Prochaine note le ${jourDit(prochaine, auj)}`) : ''}</p>
  {/if}
</Coque>

<style>
  article { margin-top: 5vh; display: flex; flex-direction: column; gap: 14px; align-items: flex-start; }
  .texte { font-family: var(--serif); font-size: 28px; line-height: 1.35; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
