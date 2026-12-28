import { gsap } from 'gsap';

/** Entradas y profundidad. El contenido es visible aunque esto no corra. */
export function iniciarEscenas(quieto: boolean, ancho: boolean): void {
  if (quieto) return;
  const lejos = (el: Element): boolean => el.getBoundingClientRect().top > innerHeight * 0.92;
  gsap.utils.toArray<HTMLElement>('[data-rev]').filter(lejos).forEach((el) => {
    gsap.from(el, { y: 70, opacity: 0, duration: 0.9, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
  gsap.utils.toArray<HTMLElement>('[data-abre]').filter(lejos).forEach((el) => {
    gsap.from(el, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut', scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
    gsap.from(el.querySelector('img'), { scale: 1.35, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
  });
  gsap.utils.toArray<HTMLElement>('[data-paralaje] img').forEach((img) => {
    gsap.fromTo(img, { scale: 1.14, yPercent: -5 }, { scale: 1.14, yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.closest('figure'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Portada del inicio: la palabra se hunde tras las torres mientras el paisaje se acerca.
  const cielo = document.querySelector<HTMLElement>('[data-amanecer]');
  if (cielo) {
    const st = { trigger: cielo, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('[data-palabra]', { yPercent: ancho ? 46 : 30, ease: 'none', scrollTrigger: { ...st } });
    gsap.to('[data-montes]', { scale: 1.12, ease: 'none', scrollTrigger: { ...st } });
  }
}
