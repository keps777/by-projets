// Le livre choisi sur « Aujourd'hui » quand plusieurs sont en cours (oublié après une séance).
const CLE = 'lire:choisi';
export function livreChoisi(): string | null { try { return localStorage.getItem(CLE); } catch { return null; } }
export function choisirLivre(id: string | null): void { try { if (id) localStorage.setItem(CLE, id); else localStorage.removeItem(CLE); } catch { /* stockage indisponible */ } }
