// Le « son doux » d'un passage d'un moment à l'autre : une note brève, sans fichier. Muet si l'appareil refuse.
let contexte: AudioContext | null = null;

/** À appeler depuis un appui : iOS n'autorise le son qu'après un geste. */
export function preparerSon(): void {
  try {
    contexte ??= new AudioContext();
    void contexte.resume();
  } catch { /* pas de son sur cet appareil */ }
}

export function sonner(): void {
  if (!contexte || contexte.state !== 'running') return;
  const t = contexte.currentTime;
  const note = contexte.createOscillator(), volume = contexte.createGain();
  note.frequency.value = 528;
  volume.gain.setValueAtTime(0.0001, t);
  volume.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  note.connect(volume).connect(contexte.destination);
  note.start(t);
  note.stop(t + 1.5);
}
