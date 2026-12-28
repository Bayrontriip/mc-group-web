import { gsap } from 'gsap';
import { franja, type Forma, type Lado } from '../data/rutas';

type Tramo = { el: HTMLElement; y: number; alto: number; x: number; color: string; largo: number; p: number; trazo?: SVGPathElement; mascara?: SVGPathElement };

/**
 * Una sola ruta por página. Los cruces (`[data-ruta="franja"]`) están en el HTML; los tramos verticales
 * que los unen se crean aquí, cambian de color según el fondo (`[data-tono]`) y terminan en `[data-aterriza]`.
 */
export function iniciarRuta(quieto: boolean): () => void {
  const main = document.querySelector<HTMLElement>('main');
  const avion = document.querySelector<HTMLElement>('[data-avion]');
  const cruces = main ? [...main.querySelectorAll<HTMLElement>('[data-ruta="franja"]')] : [];
  if (!main || !avion || !cruces.length) return () => {};
  const capa = document.createElement('div');
  capa.className = 'ruta-tramos';
  capa.setAttribute('aria-hidden', 'true');
  main.append(capa);
  let tramos: Tramo[] = [];
  const colorDe = (el: Element): string => getComputedStyle(el).getPropertyValue('--ruta').trim();

  const medir = (): void => {
    const origen = main.getBoundingClientRect();
    const margen = parseFloat(getComputedStyle(capa).paddingLeft) / 2;
    const zonas = [...main.querySelectorAll<HTMLElement>('[data-tono]')].map((z) => {
      const r = z.getBoundingClientRect();
      return { desde: r.top - origen.top, hasta: r.bottom - origen.top, color: colorDe(z) };
    });
    const base = colorDe(main);
    capa.replaceChildren();
    tramos = [];
    const vertical = (y0: number, y1: number, lado: Lado): void => {
      const cortes = [y0, ...zonas.flatMap((z) => [z.desde, z.hasta]).filter((y) => y > y0 && y < y1), y1].sort((a, b) => a - b);
      for (let i = 0; i < cortes.length - 1; i += 1) {
        const y = cortes[i]!; const alto = cortes[i + 1]! - y;
        if (alto < 1) continue;
        const color = zonas.filter((z) => y + alto / 2 > z.desde && y + alto / 2 < z.hasta).pop()?.color ?? base;
        const el = document.createElement('i');
        const x = lado === 'l' ? margen : origen.width - margen;
        el.className = 'ruta-v';
        el.style.cssText = `top:${y}px;height:${alto}px;left:${x}px;color:${color}`;
        capa.append(el);
        tramos.push({ el, y, alto, x, color, largo: 0, p: -1 });
      }
    };
    const meta = main.querySelector<HTMLElement>('[data-aterriza]')?.getBoundingClientRect();
    const fin = meta ? meta.top + meta.height / 2 - origen.top : origen.height - 48;
    cruces.forEach((el, i) => {
      // Los lados se alternan para que la ruta siempre termine a la izquierda, junto al botón final.
      const desde: Lado = (cruces.length - 1 - i) % 2 ? 'l' : 'r';
      const r = el.getBoundingClientRect();
      const y = r.top - origen.top;
      const trazo = el.querySelector<SVGPathElement>('.ruta-trazo'); const mascara = el.querySelector<SVGPathElement>('.ruta-mascara');
      if (!trazo || !mascara) return;
      const d = franja(el.dataset['forma'] as Forma, r.width, r.height, desde, margen, i === 0);
      el.querySelector('svg')?.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      el.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
      const largo = trazo.getTotalLength();
      mascara.style.strokeDasharray = `${largo}`;
      tramos.push({ el, y, alto: Math.max(1, r.height), x: 0, color: colorDe(el), largo, p: -1, trazo, mascara });
      const sigue = cruces[i + 1];
      vertical(y + r.height, sigue ? sigue.getBoundingClientRect().top - origen.top : fin, desde === 'l' ? 'r' : 'l');
    });
  };

  const estado = { punta: 0 };
  const pintar = (): void => {
    let actual: Tramo | undefined;
    for (const t of tramos) {
      const p = quieto ? 1 : Math.min(1, Math.max(0, (estado.punta - t.y) / t.alto));
      if (p !== t.p) {
        t.p = p;
        if (t.mascara) t.mascara.style.strokeDashoffset = `${t.largo * (1 - p)}`; else t.el.style.setProperty('--p', p.toFixed(4));
      }
      if (p > 0) actual = t;
    }
    if (!actual) { avion.style.visibility = 'hidden'; return; }
    const t = actual;
    const llego = t === tramos[tramos.length - 1] && t.p >= 0.995;
    let { x } = t; let y = t.y + t.alto * t.p; let giro = llego ? 0 : 90;
    if (t.trazo) {
      const largo = t.largo * t.p;
      const a = t.trazo.getPointAtLength(Math.max(0, largo - 4)); const b = t.trazo.getPointAtLength(Math.min(t.largo, largo + 4)); const r = t.trazo.getPointAtLength(largo);
      x = r.x; y = t.y + r.y; giro = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    }
    avion.style.visibility = 'visible';
    avion.style.color = t.color;
    gsap.set(avion, { x, y, rotation: giro });
  };
  const objetivo = (): number => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const s = Math.max(0, scrollY);
    // Con la página arriba del todo, el avión ya cruzó la portada y espera dentro de la pantalla.
    const inicio = tramos[0] ? Math.min(tramos[0].y + tramos[0].alto, innerHeight - 40) : 0;
    return Math.max(inicio, s + innerHeight * (0.62 + 0.38 * Math.min(1, s / max) ** 6));
  };

  medir();
  const seguir = gsap.quickTo(estado, 'punta', { duration: 0.6, ease: 'power2.out', onUpdate: pintar });
  if (!quieto) {
    // Despegue: al abrir la página el avión cruza el cielo de la portada.
    estado.punta = scrollY > 40 ? objetivo() : (tramos[0]?.y ?? 0);
    pintar();
    if (scrollY > 40) seguir(objetivo()); else gsap.to(estado, { punta: objetivo(), duration: 2.4, delay: 0.35, ease: 'power1.inOut', onUpdate: pintar, id: 'despegue' });
  } else pintar();
  const alBajar = (): void => { if (quieto) return; gsap.getById('despegue')?.kill(); seguir(objetivo()); };
  let pedido = 0; let alto = main.offsetHeight; let ancho = main.offsetWidth;
  const mirar = new ResizeObserver(() => {
    if (main.offsetHeight === alto && main.offsetWidth === ancho) return;
    alto = main.offsetHeight; ancho = main.offsetWidth;
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(() => { medir(); pintar(); alBajar(); });
  });
  mirar.observe(main);
  window.addEventListener('scroll', alBajar, { passive: true });
  return () => { cancelAnimationFrame(pedido); mirar.disconnect(); window.removeEventListener('scroll', alBajar); gsap.killTweensOf(estado); capa.remove(); };
}
