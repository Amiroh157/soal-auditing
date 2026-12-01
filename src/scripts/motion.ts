import { gsap } from 'gsap';
import Lenis from 'lenis';

// One lifecycle and one GSAP clock. No loader or hidden-until-JS content.
export function boot() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lenis: Lenis | undefined;
  let ticker: ((time: number) => void) | undefined;
  let ctx: gsap.Context | undefined;
  const cleanups: (() => void)[] = [];
  function onPage() {
    ctx = gsap.context(() => {
      if (!reduced.matches) {
        gsap.from('[data-intro]', { y: 14, duration: .65, ease: 'power3.out', clearProps: 'transform' });
        if (matchMedia('(min-width: 761px) and (pointer: fine)').matches && !document.querySelector('[data-exam-id]')) {
          lenis = new Lenis({ lerp: .13, anchors: true });
          ticker = time => lenis?.raf(time * 1000);
          gsap.ticker.add(ticker);
        }
      }
      // The selected tab is the sole driver for all file-selection visuals.
      const tabs = document.querySelectorAll<HTMLAnchorElement>('[data-file-tab]');
      const label = document.querySelector('#file-selected');
      tabs.forEach(tab => {
        const select = () => {
          tabs.forEach(t => t.classList.toggle('selected', t === tab));
          if (label) label.textContent = `${tab.dataset.fileTab!.padStart(2, '0')} / ${tab.dataset.title}`;
        };
        tab.addEventListener('pointerenter', select);
        tab.addEventListener('focus', select);
        cleanups.push(() => { tab.removeEventListener('pointerenter', select); tab.removeEventListener('focus', select); });
      });
    });
  }
  function cleanup() {
    ctx?.revert();
    cleanups.splice(0).forEach(fn => fn());
    if (ticker) gsap.ticker.remove(ticker);
    lenis?.destroy();
    ticker = undefined; lenis = undefined;
  }
  onPage();
  reduced.addEventListener('change', () => { cleanup(); onPage(); });
  addEventListener('pagehide', cleanup);
  addEventListener('pageshow', e => { if (e.persisted) onPage(); });
}
