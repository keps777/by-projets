// Pont entre « Le Chemin » (dans son cadre) et Luther Life : la base et le compte que l'application d'origine attend (spec §29).
(() => {
  'use strict';
  const hote = window.parent.__chemin;
  if (!hote) return;
  hote.habiller(document);
  const ecoutes = [];
  // Une écoute n'est rappelée que si ce qu'elle regarde a changé.
  const suivre = (chemin, lire, ok) => {
    let connu;
    const voir = () => { const s = hote.signature(chemin); if (s === connu) return; connu = s; ok(lire()); };
    ecoutes.push(voir);
    queueMicrotask(voir);
  };
  hote.ecouter(() => { for (const voir of ecoutes) voir(); });
  const db = {
    collection: (col) => ({
      onSnapshot: (ok) => suivre(col, () => ({ docs: JSON.parse(hote.collection(col)).map((d) => ({ id: d.id, data: () => d.data })) }), ok)
    }),
    doc: (chemin) => ({
      onSnapshot: (ok) => suivre(chemin, () => { const j = hote.doc(chemin); return { exists: j != null, data: () => JSON.parse(j) }; }, ok),
      set: async (v) => hote.ecrire(chemin, JSON.stringify(v)),
      update: async (patch) => { const j = hote.doc(chemin); hote.ecrire(chemin, JSON.stringify({ ...(j ? JSON.parse(j) : {}), ...patch })); },
      delete: async () => hote.ecrire(chemin, null)
    })
  };
  window.claude = { use: async (nom) => (nom === 'db' ? db : nom === 'user' ? { id: async () => 'moi' } : null) };
})();
