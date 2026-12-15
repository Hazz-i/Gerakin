import { useEffect, useRef } from 'react';

export function useLandingMotion() {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scope.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const init = async () => {
      const { default: gsap } = await import('gsap');
      if (cancelled || !scope.current) return;

      const root = scope.current;
      const cleanupListeners: (() => void)[] = [];

      const ctx = gsap.context(() => {
        const bindOnce = (
          trigger: HTMLElement,
          build: (tl: gsap.core.Timeline) => void,
          options?: { immediate?: boolean; rootMargin?: string },
        ) => {
          const tl = gsap.timeline({ paused: true });
          build(tl);
          cleanupListeners.push(() => tl.kill());

          if (options?.immediate) {
            tl.play();
            return;
          }

          if (typeof IntersectionObserver !== 'undefined') {
            const observer = new IntersectionObserver(
              ([entry]) => {
                if (entry.isIntersecting) {
                  tl.play();
                  observer.disconnect();
                }
              },
              { threshold: 0.06, rootMargin: options?.rootMargin ?? '0px 0px -8% 0px' },
            );
            observer.observe(trigger);
            cleanupListeners.push(() => observer.disconnect());
          } else {
            tl.play();
          }
        };

        const sections = gsap.utils.toArray<HTMLElement>('[data-reveal-section]', root);

        sections.forEach((section) => {
          if (section.matches('.hero')) {
            const heroCopy = section.querySelector<HTMLElement>('.hero-copy');
            if (!heroCopy) return;
            const items = gsap.utils.toArray<HTMLElement>('h1, .hero-copy > p, .hero-actions, .hero-note', heroCopy);
            const preview = section.querySelector('.product-preview-frame');
            bindOnce(
              heroCopy,
              (tl) => {
                if (items.length) {
                  tl.fromTo(
                    items,
                    { autoAlpha: 0, y: 14 },
                    { autoAlpha: 1, y: 0, duration: 0.52, stagger: 0.075, ease: 'power3.out' },
                  );
                }
                if (preview) {
                  tl.fromTo(
                    preview,
                    { autoAlpha: 0, scale: 0.97 },
                    { autoAlpha: 1, scale: 1, duration: 0.52, stagger: 0.045, ease: 'power3.out' },
                    '-=0.35',
                  );
                }
              },
              { immediate: true },
            );
            return;
          }

          const revealNodes = gsap.utils.toArray<HTMLElement>('[data-reveal]', section);
          if (!revealNodes.length) return;
          bindOnce(section, (tl) => {
            tl.fromTo(
              revealNodes,
              { autoAlpha: 0, y: 18, scale: 0.985 },
              { autoAlpha: 1, y: 0, scale: 1, duration: 0.52, stagger: 0.065, ease: 'power3.out' },
            );
          });
        });
      }, root);

      revert = () => {
        cleanupListeners.forEach((fn) => fn());
        ctx.revert();
      };
    };

    const rafId = window.requestAnimationFrame(() => void init());

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      revert?.();
    };
  }, []);

  return scope;
}
