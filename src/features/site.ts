import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduced) {
  const lenis = new Lenis({ lerp: .09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  (window as any).__lenis = lenis;
}

const btn = document.getElementById('menuBtn'), menu = document.getElementById('mnav');
btn?.addEventListener('click', () => { const v = !menu!.classList.contains('open'); menu!.classList.toggle('open', v); btn.setAttribute('aria-expanded', String(v)); });

document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
  el.classList.add('split');
  el.innerHTML = el.innerHTML.split(/(<br\s*\/?>)/).map((part) => /<br/.test(part) ? part : part.split(' ').filter(Boolean).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ')).join('');
  if (reduced) return;
  gsap.from(el.querySelectorAll('.w > span'), { yPercent: 110, duration: 1.2, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' }, delay: Number(el.dataset.split || 0) });
});

document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
  if (reduced) { el.style.opacity = '1'; el.style.transform = 'none'; return; }
  gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: Number(el.dataset.reveal || 0), scrollTrigger: { trigger: el, start: 'top 88%' } });
});

document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
  const to = Number(el.dataset.count), dec = (el.dataset.count!.split('.')[1] ?? '').length;
  const o = { v: 0 };
  if (reduced) { el.textContent = to.toFixed(dec).replace('.', ','); return; }
  gsap.to(o, { v: to, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => { el.textContent = o.v.toFixed(dec).replace('.', ','); } });
});

export { gsap, ScrollTrigger };
