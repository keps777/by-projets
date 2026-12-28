/** Une zone de texte qui grandit avec ce qu'on y écrit. */
export function ajuster(el: HTMLTextAreaElement, _valeur?: string) {
  const regler = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px`; };
  requestAnimationFrame(regler);
  el.addEventListener('input', regler);
  return { update: () => requestAnimationFrame(regler), destroy: () => el.removeEventListener('input', regler) };
}
