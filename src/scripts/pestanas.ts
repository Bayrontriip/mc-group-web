/** Convierte secciones consecutivas en pestañas accesibles. Con `data-hash`, cada panel tiene su propia URL. */
export function iniciarPestanas(signal: AbortSignal): void {
  document.querySelectorAll<HTMLElement>('[data-pestanas]').forEach((raiz) => {
    const botones = [...raiz.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const paneles = [...raiz.querySelectorAll<HTMLElement>('[data-panel]')];
    const conHash = raiz.hasAttribute('data-hash');
    const vertical = raiz.querySelector('[role="tablist"]')?.getAttribute('aria-orientation') === 'vertical';
    const elegir = (i: number, foco = false, guardar = false): void => {
      botones.forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      paneles.forEach((p, j) => p.toggleAttribute('data-on', i === j));
      raiz.dataset['activo'] = String(i);
      raiz.style.setProperty('--activo', String(i));
      if (foco) botones[i]?.focus();
      if (guardar && conHash) history.replaceState(history.state, '', `#${paneles[i]?.id ?? ''}`);
    };
    paneles.forEach((p, i) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', botones[i]?.id ?? ''); p.tabIndex = 0; });
    botones.forEach((b, i) => {
      b.addEventListener('click', () => elegir(i, false, true), { signal });
      b.addEventListener('keydown', (e) => {
        const n = botones.length;
        const mov: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1, ...(vertical ? { ArrowDown: i + 1, ArrowUp: i - 1 } : {}) };
        const destino = mov[e.key];
        if (destino === undefined) return;
        e.preventDefault();
        elegir((destino + n) % n, true, true);
      }, { signal });
    });
    raiz.querySelectorAll<HTMLElement>('[data-siguiente]').forEach((s) => s.addEventListener('click', () => {
      elegir((Number(raiz.dataset['activo']) + 1) % botones.length, true, true);
    }, { signal }));
    const desdeHash = (): number => paneles.findIndex((p) => p.id && `#${p.id}` === location.hash);
    const inicial = conHash ? desdeHash() : -1;
    elegir(inicial >= 0 ? inicial : 0);
    if (inicial >= 0) raiz.scrollIntoView();
    if (conHash) window.addEventListener('hashchange', () => { const i = desdeHash(); if (i >= 0) elegir(i); }, { signal });
  });
}
