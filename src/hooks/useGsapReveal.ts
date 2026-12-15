import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';

interface GsapRevealOptions {
  selector?: string;
  deps?: ReadonlyArray<unknown>;
  y?: number;
  duration?: number;
  stagger?: number;
}

/**
 * Modular GSAP entrance & stagger animation hook for Studio panels, cards, and modals.
 * Automatically honors prefers-reduced-motion and cleans up via gsap.context().
 */
export function useGsapReveal(
  ref: RefObject<HTMLElement | null>,
  { selector, deps = [], y = 12, duration = 0.34, stagger = 0.045 }: GsapRevealOptions = {},
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const targets = selector ? el.querySelectorAll(selector) : el;
      if (!targets || (targets instanceof NodeList && targets.length === 0)) return;
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y },
        {
          autoAlpha: 1,
          y: 0,
          duration,
          stagger: selector ? stagger : 0,
          ease: 'power2.out',
          clearProps: 'opacity,visibility,transform',
        },
      );
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
