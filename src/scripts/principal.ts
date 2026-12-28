import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { iniciarRuta } from './ruta';
import { iniciarEscenas } from './escenas';
import { iniciarMenu } from './menu';
import { iniciarPestanas } from './pestanas';

gsap.registerPlugin(ScrollTrigger);

/** Cada módulo recibe una señal que se cancela al salir de la página: así no quedan listeners duplicados. */
type Modulo = { iniciar: (raiz: HTMLElement, senal: AbortSignal) => void };
const porDemanda: Record<string, () => Promise<Modulo>> = {
  filtros: () => import('./filtros'),
  visor: () => import('./visor'),
  constelacion: () => import('./constelacion'),
  vinas: () => import('./vinas'),
  florecer: () => import('./florecer'),
  descanso: () => import('./descanso'),
  barra: () => import('./barra'),
  reservar: () => import('./reservar'),
  contacto: () => import('./contacto'),
};

let limpiar: (() => void) | undefined;

function entrar(): void {
  limpiar?.();
  const control = new AbortController();
  const { signal } = control;
  iniciarMenu(signal);
  iniciarPestanas(signal);
  const mm = gsap.matchMedia();
  mm.add({ quieto: '(prefers-reduced-motion: reduce)', ancho: '(min-width: 901px)', siempre: 'all' }, (ctx) => {
    const c = ctx.conditions as { quieto: boolean; ancho: boolean };
    iniciarEscenas(c.quieto, c.ancho);
    return iniciarRuta(c.quieto);
  });
  document.querySelectorAll<HTMLElement>('[data-modulo]').forEach((raiz) => {
    const cargar = porDemanda[raiz.dataset['modulo'] ?? ''];
    void cargar?.().then((m) => { if (!signal.aborted) m.iniciar(raiz, signal); });
  });
  void document.fonts.ready.then(() => { if (!signal.aborted) ScrollTrigger.refresh(); });
  limpiar = () => { control.abort(); mm.revert(); limpiar = undefined; };
}

document.addEventListener('astro:page-load', entrar);
document.addEventListener('astro:before-swap', () => limpiar?.());

/** Cambio de página: un telón naranjo con el avión al frente cubre, y se abre sobre la página nueva. */
const telon = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-telon]');
document.addEventListener('astro:before-preparation', (e) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cargar = e.loader;
  e.loader = async () => {
    const t = telon();
    if (t) t.dataset['fase'] = 'cubre';
    await Promise.all([cargar(), new Promise((listo) => { setTimeout(listo, 340); })]);
  };
});
document.addEventListener('astro:after-swap', () => { const t = telon(); if (t?.dataset['fase']) t.dataset['fase'] = 'cubierto'; });
document.addEventListener('astro:page-load', () => {
  const t = telon();
  if (!t?.dataset['fase']) return;
  requestAnimationFrame(() => { t.dataset['fase'] = 'abre'; });
  setTimeout(() => { if (t.dataset['fase'] === 'abre') delete t.dataset['fase']; }, 520);
});
