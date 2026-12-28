/** Visor de galería sobre <dialog>: el navegador encierra el foco y Escape cierra. */
export function iniciar(raiz: HTMLElement, signal: AbortSignal): void {
  const visor = document.querySelector<HTMLDialogElement>('[data-visor]');
  const img = visor?.querySelector<HTMLImageElement>('[data-visor-img]');
  const pie = visor?.querySelector<HTMLElement>('[data-visor-pie]');
  const num = visor?.querySelector<HTMLElement>('[data-visor-num]');
  if (!visor || !img || !pie || !num) return;
  let actual: HTMLAnchorElement | undefined;
  const visibles = (): HTMLAnchorElement[] => [...raiz.querySelectorAll<HTMLAnchorElement>('li:not([hidden]) > a')];
  const mostrar = (a: HTMLAnchorElement): void => {
    actual = a;
    const lista = visibles();
    img.width = Number(a.dataset['ancho']);
    img.height = Number(a.dataset['alto']);
    img.src = a.href;
    img.alt = a.dataset['alt'] ?? '';
    pie.textContent = `${a.dataset['pie'] ?? ''}${a.dataset['ref'] === undefined ? '' : ' (imagen referencial)'}`;
    num.textContent = `${lista.indexOf(a) + 1} de ${lista.length}`;
  };
  const mover = (n: number): void => {
    const lista = visibles();
    const i = actual ? lista.indexOf(actual) : 0;
    const destino = lista[(i + n + lista.length) % lista.length];
    if (destino) mostrar(destino);
  };
  raiz.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-pie]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    mostrar(a);
    visor.showModal();
  }, { signal });
  visor.querySelector('[data-visor-cerrar]')?.addEventListener('click', () => visor.close(), { signal });
  visor.querySelector('[data-visor-atras]')?.addEventListener('click', () => mover(-1), { signal });
  visor.querySelector('[data-visor-sigue]')?.addEventListener('click', () => mover(1), { signal });
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') mover(1);
    if (e.key === 'ArrowLeft') mover(-1);
  }, { signal });
  visor.addEventListener('close', () => actual?.focus(), { signal });
  let x0 = 0;
  visor.addEventListener('touchstart', (e) => { x0 = e.changedTouches[0]?.clientX ?? 0; }, { signal, passive: true });
  visor.addEventListener('touchend', (e) => {
    const d = (e.changedTouches[0]?.clientX ?? 0) - x0;
    if (Math.abs(d) > 50) mover(d < 0 ? 1 : -1);
  }, { signal, passive: true });
}
