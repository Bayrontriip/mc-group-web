export function iniciarMenu(signal: AbortSignal): void {
  const cabecera = document.querySelector<HTMLElement>('.cabecera');
  const alBajar = (): void => { cabecera?.toggleAttribute('data-solida', scrollY > 40); };
  alBajar();
  window.addEventListener('scroll', alBajar, { signal, passive: true });
  const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
  const abrir = document.querySelector<HTMLElement>('[data-menu-abrir]');
  if (!menu || !abrir) return;
  abrir.setAttribute('role', 'button');
  abrir.setAttribute('aria-haspopup', 'dialog');
  const mostrar = (e: Event): void => { e.preventDefault(); menu.showModal(); };
  abrir.addEventListener('click', mostrar, { signal });
  abrir.addEventListener('keydown', (e) => { if (e.key === ' ') mostrar(e); }, { signal });
  menu.querySelector('[data-menu-cerrar]')?.addEventListener('click', () => menu.close(), { signal });
  menu.addEventListener('close', () => abrir.focus({ preventScroll: true }), { signal });
}
