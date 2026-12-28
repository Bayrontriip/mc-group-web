import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const MAXIMO = 40;

export function iniciar(raiz: HTMLElement, signal: AbortSignal): void {
  const campo = raiz.querySelector<SVGSVGElement>('[data-campo]');
  const grupo = raiz.querySelector<SVGGElement>('[data-flores]');
  const estado = raiz.querySelector<HTMLElement>('[data-estado]');
  if (!campo || !grupo || !estado) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let total = 0;
  const plantar = (x: number, y: number): void => {
    const e = 0.55 + (y / campo.clientHeight) * 0.75;
    const alto = 74 + Math.random() * 70;
    const giro = Math.random() * 24 - 12;
    const f = document.createElementNS(NS, 'g');
    f.setAttribute('class', 'flor');
    f.setAttribute('transform', `translate(${x} ${y}) scale(${e.toFixed(2)})`);
    const petalos = [0, 72, 144, 216, 288].map((a) => `<path d="M0 0C-16-10-14-32 0-36C14-32 16-10 0 0z" transform="rotate(${a})"/>`).join('');
    f.innerHTML = `<path class="tallo" d="M0 0Q${giro} ${-alto / 2} 0 ${-alto}"/><g transform="translate(0 ${-alto})"><g class="corola">${petalos}<circle r="5"/></g></g>`;
    grupo.append(f);
    if (grupo.childElementCount > MAXIMO) grupo.firstElementChild?.remove();
    if (!quieto) {
      gsap.from(f.querySelector('.tallo'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.5, ease: 'power2.out' });
      gsap.from(f.querySelector('.corola'), { scale: 0, rotation: -60, transformOrigin: '50% 50%', duration: 0.6, delay: 0.3, ease: 'power3.out' });
    }
  };
  const contar = (): void => {
    total += 1;
    estado.textContent = total === 1 ? 'Una flor. El desierto recién empieza.' : total < 8 ? `${total} flores. Sigue.` : `${total} flores donde antes había solo tierra.`;
  };
  const suelo = (): number => campo.clientHeight * 0.52;
  campo.addEventListener('click', (e) => {
    const r = campo.getBoundingClientRect();
    plantar(e.clientX - r.left, Math.max(suelo(), e.clientY - r.top));
    contar();
  }, { signal });
  raiz.querySelector('[data-flor]')?.addEventListener('click', () => {
    plantar(campo.clientWidth * (0.08 + Math.random() * 0.84), suelo() + Math.random() * campo.clientHeight * 0.42);
    contar();
  }, { signal });
  [[0.12, 0.8], [0.3, 0.66], [0.55, 0.9], [0.74, 0.7], [0.9, 0.86]].forEach(([x, y]) => plantar(campo.clientWidth * x!, campo.clientHeight * y!));
}
