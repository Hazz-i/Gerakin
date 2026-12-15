import { useEffect, useRef, useState } from 'react';

export function AnimatedBrandText({
  children,
  className = '',
  animateOnView = false,
}: {
  children: string;
  className?: string;
  animateOnView?: boolean;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!root.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    if (!animateOnView) {
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [animateOnView]);

  const chars = Array.from(children);

  return (
    <span ref={root} className={`brand-animated-text ${visible ? 'is-visible' : ''} ${className}`.trim()}>
      <span className="sr-only">{children}</span>
      {chars.map((char, index) => (
        <span
          aria-hidden="true"
          key={`${char}-${index}`}
          className="brand-animated-char"
          style={{ transitionDelay: visible ? `${index * 36}ms` : '0ms' }}
        >
          {char === ' ' ? '\u00a0' : char}
        </span>
      ))}
    </span>
  );
}
