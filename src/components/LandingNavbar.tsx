import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useLiquidPillTrack } from '@/hooks/useLiquidPillTrack';
import { navigate, ROUTES } from '@/lib/routes';

type SectionKey = 'how' | 'made' | 'start' | 'promo';
type DrawerLinkBox = { top: number; bottom: number; center: number; height: number };
type DrawerDragSession = {
  pointerId: number;
  startY: number;
  lastY: number;
  initialTop: number;
  initialHeight: number;
  moved: boolean;
  previewKey: SectionKey;
  boxes: Partial<Record<SectionKey, DrawerLinkBox>>;
};

const SECTION_LABELS: Record<SectionKey, string> = {
  how: 'Cara kerja',
  made: 'Hasil',
  start: 'Mulai',
  promo: 'Promo',
};

interface LandingNavbarProps {
  onGoLogin: (trial?: boolean) => void;
  showPriceLabel?: boolean;
}

export function LandingNavbar({ onGoLogin, showPriceLabel }: LandingNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey | null>(null);
  const [hoveredSection, setHoveredSection] = useState<SectionKey | null>(null);
  const [drawerHoveredSection, setDrawerHoveredSection] = useState<SectionKey | null>(null);
  const [drawerIsPulling, setDrawerIsPulling] = useState(false);
  const [drawerIsDragging, setDrawerIsDragging] = useState(false);
  const [drawerPullPreview, setDrawerPullPreview] = useState<SectionKey | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const drawerNavRef = useRef<HTMLDivElement | null>(null);
  const drawerIndicatorRef = useRef<HTMLSpanElement | null>(null);
  const linkRefs = useRef<Partial<Record<SectionKey, HTMLElement | null>>>({});
  const drawerLinkRefs = useRef<Partial<Record<SectionKey, HTMLElement | null>>>({});
  const drawerDragSessionRef = useRef<DrawerDragSession | null>(null);
  const drawerSuppressClickRef = useRef(false);
  const drawerSuppressClickTimerRef = useRef<number | null>(null);
  const drawerCommitRef = useRef<(sectionId: SectionKey) => void>(() => {});
  const scrollTargetLockRef = useRef<{
    section: SectionKey;
    targetY: number;
    expiresAt: number;
  } | null>(null);

  const sectionKeys = useMemo<readonly SectionKey[]>(
    () => (showPriceLabel ? (['how', 'made', 'start', 'promo'] as const) : (['how', 'made', 'start'] as const)),
    [showPriceLabel],
  );

  const scrollToSection = useCallback((id: SectionKey | 'home') => {
    setMenuOpen(false);
    setDrawerHoveredSection(null);
    setHoveredSection(null);
    const el = document.getElementById(id);
    if (!el) {
      navigate(id === 'home' ? ROUTES.landing : `${ROUTES.landing}#${id}`);
      return;
    }
    const headerHeight = document.querySelector<HTMLElement>('.site-header')?.getBoundingClientRect().height ?? 74;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerHeight - 12);
    if (id !== 'home') {
      setActiveSection(id);
      scrollTargetLockRef.current = {
        section: id,
        targetY: top,
        expiresAt: performance.now() + 1400,
      };
    } else {
      scrollTargetLockRef.current = null;
      setActiveSection(null);
    }
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const { metrics, isPulling, isDragging, pullPreviewKey, handleTrackPointerDown, shouldSuppressClick } =
    useLiquidPillTrack<SectionKey>({
      keys: sectionKeys,
      activeKey: activeSection,
      hoveredKey: hoveredSection,
      containerRef: navRef,
      itemRefs: linkRefs,
      trackPadding: 4,
      onSelect: scrollToSection,
    });

  const drawerHighlightedSection =
    (drawerIsPulling && drawerPullPreview !== null ? drawerPullPreview : null) ??
    drawerHoveredSection ??
    activeSection;
  const isDrawerSolidActivePill =
    !drawerIsPulling && activeSection !== null && drawerHighlightedSection === activeSection;
  drawerCommitRef.current = scrollToSection;

  useLayoutEffect(() => {
    const container = drawerNavRef.current;
    const indicator = drawerIndicatorRef.current;
    if (!container || !indicator || drawerDragSessionRef.current?.moved) return;
    const target = drawerHighlightedSection !== null ? drawerLinkRefs.current[drawerHighlightedSection] : null;

    const update = () => {
      if (!target || target.offsetHeight <= 0) {
        indicator.style.opacity = '0';
        return;
      }
      indicator.style.height = `${target.offsetHeight}px`;
      indicator.style.transform = `translate3d(0, ${target.offsetTop}px, 0)`;
      indicator.style.opacity = '1';
    };
    const frameId = window.requestAnimationFrame(update);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(container);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer?.disconnect();
    };
  }, [drawerHighlightedSection, menuOpen, sectionKeys]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const session = drawerDragSessionRef.current;
      const container = drawerNavRef.current;
      const indicator = drawerIndicatorRef.current;
      if (!session || !container || !indicator || event.pointerId !== session.pointerId) return;
      const deltaY = event.clientY - session.startY;
      if (!session.moved && Math.abs(deltaY) < 6) return;
      if (!session.moved) {
        session.moved = true;
        setDrawerIsDragging(true);
      }
      let nearest = session.previewKey;
      let nearestDistance = Number.POSITIVE_INFINITY;
      for (const key of sectionKeys) {
        const box = session.boxes[key];
        if (!box) continue;
        if (event.clientY >= box.top && event.clientY <= box.bottom) {
          nearest = key;
          nearestDistance = 0;
          break;
        }
        const distance = Math.abs(event.clientY - box.center);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = key;
        }
      }
      if (nearest !== session.previewKey) {
        session.previewKey = nearest;
        setDrawerPullPreview(nearest);
      }
      const target = session.boxes[nearest];
      const height = target?.height ?? session.initialHeight;
      const topLimit = Math.max(0, container.scrollHeight - height);
      const top = Math.max(0, Math.min(topLimit, session.initialTop + deltaY));
      const velocity = event.clientY - session.lastY;
      session.lastY = event.clientY;
      const stretchY = 1 + Math.min(0.14, Math.abs(velocity) * 0.008);
      indicator.style.height = `${height}px`;
      indicator.style.transform = `translate3d(0, ${top}px, 0) scaleY(${stretchY})`;
      indicator.style.opacity = '1';
    };

    const end = (event: PointerEvent, commit: boolean) => {
      const session = drawerDragSessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;
      drawerDragSessionRef.current = null;
      setDrawerIsPulling(false);
      setDrawerIsDragging(false);
      setDrawerPullPreview(null);
      if (session.moved) {
        drawerSuppressClickRef.current = true;
        window.clearTimeout(drawerSuppressClickTimerRef.current ?? undefined);
        drawerSuppressClickTimerRef.current = window.setTimeout(() => {
          drawerSuppressClickRef.current = false;
          drawerSuppressClickTimerRef.current = null;
        }, 420);
        if (commit) drawerCommitRef.current(session.previewKey);
      }
    };
    const up = (event: PointerEvent) => end(event, true);
    const cancel = (event: PointerEvent) => end(event, false);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [sectionKeys]);

  const handleDrawerPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || (event.pointerType !== 'touch' && event.button !== 0)) return;
    const container = drawerNavRef.current;
    if (!container) return;
    const boxes: DrawerDragSession['boxes'] = {};
    for (const key of sectionKeys) {
      const link = drawerLinkRefs.current[key];
      if (!link) continue;
      const rect = link.getBoundingClientRect();
      boxes[key] = { top: rect.top, bottom: rect.bottom, center: rect.top + rect.height / 2, height: rect.height };
    }
    let initialKey: SectionKey = sectionKeys[0];
    let closestDistance = Number.POSITIVE_INFINITY;
    for (const key of sectionKeys) {
      const box = boxes[key];
      if (!box) continue;
      if (event.clientY >= box.top && event.clientY <= box.bottom) {
        initialKey = key;
        closestDistance = 0;
        break;
      }
      const distance = Math.abs(event.clientY - box.center);
      if (distance < closestDistance) {
        closestDistance = distance;
        initialKey = key;
      }
    }
    const target = drawerLinkRefs.current[initialKey];
    if (!target) return;
    const targetRect = target.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    drawerDragSessionRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      initialTop: targetRect.top - containerRect.top + container.scrollTop,
      initialHeight: targetRect.height,
      moved: false,
      previewKey: initialKey,
      boxes,
    };
    setDrawerIsPulling(true);
    setDrawerPullPreview(initialKey);
  };

  useEffect(() => {
    const header = document.querySelector('.site-header');
    const releaseLock = () => {
      scrollTargetLockRef.current = null;
    };
    const releaseLockOnKey = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        scrollTargetLockRef.current = null;
      }
    };
    const update = () => {
      setScrolled(window.scrollY > 24);
      setHoveredSection(null);
      const lock = scrollTargetLockRef.current;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      const lastKey = sectionKeys[sectionKeys.length - 1];
      if (lock) {
        const arrived = Math.abs(window.scrollY - lock.targetY) <= 32 || (lock.section === lastKey && atBottom);
        if (!arrived && performance.now() < lock.expiresAt) {
          setActiveSection((prev) => (prev === lock.section ? prev : lock.section));
          return;
        }
        scrollTargetLockRef.current = null;
      }

      const marker = (header?.getBoundingClientRect().bottom ?? 76) + 28;
      let current: SectionKey | null = null;
      for (const key of sectionKeys) {
        const bounds = document.getElementById(key)?.getBoundingClientRect();
        if (bounds && bounds.top <= marker) current = key;
      }
      if (atBottom && lastKey) current = lastKey;
      setActiveSection(current);
    };
    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', releaseLock, { passive: true });
    window.addEventListener('touchstart', releaseLock, { passive: true });
    window.addEventListener('keydown', releaseLockOnKey);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', releaseLock);
      window.removeEventListener('touchstart', releaseLock);
      window.removeEventListener('keydown', releaseLockOnKey);
    };
  }, [sectionKeys]);

  useEffect(() => {
    if (!menuOpen) return;
    const openScrollY = window.scrollY;
    const closeAfterScroll = () => {
      if (Math.abs(window.scrollY - openScrollY) > 16) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('scroll', closeAfterScroll, { passive: true });
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('scroll', closeAfterScroll);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const highlighted =
    (isPulling && pullPreviewKey !== null ? pullPreviewKey : null) ?? hoveredSection ?? activeSection;
  const isSolidActive = !isPulling && activeSection !== null && highlighted === activeSection;

  return (
    <>
      <header
        className={`site-header ${scrolled ? 'is-scrolled' : ''} ${menuOpen ? 'is-menu-open' : ''}`}
        data-scrolled={scrolled}
      >
        <div className="nav-inner">
          <button
            type="button"
            className="brand"
            onClick={() => scrollToSection('home')}
            aria-label="Gerakin | Studio Video AI"
          >
            <span className="site-mark" aria-hidden="true">
              <Sparkles size={15} />
            </span>
            <span>Gerakin</span>
          </button>

          <nav
            ref={navRef}
            className={`main-nav relative ${isPulling ? 'is-pulling' : ''} ${isDragging ? 'is-dragging' : ''}`}
            aria-label="Navigasi utama"
            onPointerDown={handleTrackPointerDown}
            onMouseLeave={() => setHoveredSection(null)}
          >
            <span
              aria-hidden="true"
              className={`main-nav-indicator ${isSolidActive ? 'is-at-selection' : ''} ${isPulling ? 'is-pulling' : ''} ${isDragging ? 'is-dragging' : ''}`}
              style={{
                width: `${metrics.width}px`,
                transform: `translate3d(${metrics.left}px, 0, 0) scaleX(${metrics.scaleX})`,
                opacity: metrics.visible ? 1 : 0,
              }}
            />
            {sectionKeys.map((key) => {
              const isActive = activeSection === key;
              const isHover = highlighted === key;
              return (
                <a
                  key={key}
                  ref={(el) => {
                    linkRefs.current[key] = el;
                  }}
                  href={`#${key}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`${isActive ? 'is-pill-active' : ''} ${isHover ? 'is-pill-hover' : ''}`}
                  onMouseEnter={() => setHoveredSection(key)}
                  onFocus={() => setHoveredSection(key)}
                  onBlur={() => setHoveredSection(null)}
                  onClick={(e) => {
                    e.preventDefault();
                    if (shouldSuppressClick()) return;
                    scrollToSection(key);
                  }}
                >
                  {SECTION_LABELS[key]}
                </a>
              );
            })}
          </nav>

          <div className="header-actions">
            <ThemeToggle />
            <button
              type="button"
              className="btn-primary nav-action-cta"
              onClick={() => onGoLogin(true)}
            >
              Mulai gratis
            </button>
            <button
              type="button"
              className={`menu-toggle ${menuOpen ? 'is-open' : ''}`}
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() =>
                setMenuOpen((open) => {
                  if (!open) setDrawerHoveredSection(null);
                  return !open;
                })
              }
            >
              <span className="hamburger-icon" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu-layer ${menuOpen ? 'is-open' : ''}`}>
        <button
          type="button"
          className="mobile-menu-backdrop"
          aria-label="Tutup menu"
          onClick={() => setMenuOpen(false)}
        />
        <nav
          id="mobile-navigation"
          className="mobile-menu"
          aria-label="Menu navigasi"
          role="dialog"
          aria-modal="true"
          aria-hidden={!menuOpen}
        >
          <div
            ref={drawerNavRef}
            className={`drawer-links ${drawerIsPulling ? 'is-pulling' : ''} ${drawerIsDragging ? 'is-dragging' : ''}`}
            onPointerDown={handleDrawerPointerDown}
          >
            <span
              ref={drawerIndicatorRef}
              aria-hidden="true"
              className={`main-nav-indicator drawer-nav-indicator ${isDrawerSolidActivePill ? 'is-at-selection' : ''} ${drawerIsPulling ? 'is-pulling' : ''} ${drawerIsDragging ? 'is-dragging' : ''}`}
            />
            {sectionKeys.map((key) => (
              <a
                key={key}
                ref={(el) => {
                  drawerLinkRefs.current[key] = el;
                }}
                href={`#${key}`}
                aria-current={activeSection === key ? 'location' : undefined}
                className={`${activeSection === key ? 'is-pill-active' : ''} ${drawerHighlightedSection === key ? 'is-pill-hover' : ''}`}
                onMouseEnter={() => setDrawerHoveredSection(key)}
                onFocus={() => setDrawerHoveredSection(key)}
                onBlur={() => setDrawerHoveredSection(null)}
                onClick={(e) => {
                  e.preventDefault();
                  if (drawerSuppressClickRef.current) {
                    drawerSuppressClickRef.current = false;
                    window.clearTimeout(drawerSuppressClickTimerRef.current ?? undefined);
                    drawerSuppressClickTimerRef.current = null;
                    return;
                  }
                  setDrawerHoveredSection(null);
                  scrollToSection(key);
                }}
              >
                {SECTION_LABELS[key]}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
}
