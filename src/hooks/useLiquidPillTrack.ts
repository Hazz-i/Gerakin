import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';

type UseLiquidPillTrackOptions<K extends string | number> = {
  keys: readonly K[];
  activeKey: K | null;
  hoveredKey?: K | null;
  containerRef: RefObject<HTMLElement | null>;
  itemRefs: RefObject<Partial<Record<K, HTMLElement | null>>>;
  trackPadding?: number;
  onSelect?: (key: K) => void;
};

type PillMetrics = {
  left: number;
  width: number;
  scaleX: number;
  ready: boolean;
  visible: boolean;
};

const DRAG_THRESHOLD_PX = 6;

export function useLiquidPillTrack<K extends string | number>({
  keys,
  activeKey,
  hoveredKey = null,
  containerRef,
  itemRefs,
  trackPadding = 4,
  onSelect,
}: UseLiquidPillTrackOptions<K>) {
  const [metrics, setMetrics] = useState<PillMetrics>({
    left: trackPadding,
    width: 0,
    scaleX: 1,
    ready: false,
    visible: false,
  });
  const [isPulling, setIsPulling] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [pullPreviewKey, setPullPreviewKey] = useState<K | null>(null);

  const dragSessionRef = useRef<{
    pointerId: number;
    startX: number;
    lastX: number;
    initialLeft: number;
    initialWidth: number;
    moved: boolean;
    previewKey: K | null;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const keysRef = useRef(keys);
  keysRef.current = keys;

  const targetKey = (isPulling && pullPreviewKey !== null ? pullPreviewKey : null) ?? hoveredKey ?? activeKey;

  const measureKey = useCallback(
    (key: K | null) => {
      const container = containerRef.current;
      const item = key !== null ? itemRefs.current[key] : null;
      if (!container || !item) return null;
      return { left: item.offsetLeft, width: item.offsetWidth };
    },
    [containerRef, itemRefs],
  );

  const syncToTarget = useCallback(() => {
    if (dragSessionRef.current?.moved) return;
    const measured = measureKey(targetKey);
    if (!measured || measured.width <= 0) {
      setMetrics((prev) => (prev.visible ? { ...prev, visible: false, scaleX: 1 } : prev));
      return;
    }
    setMetrics({ left: measured.left, width: measured.width, scaleX: 1, ready: true, visible: true });
  }, [measureKey, targetKey]);

  useLayoutEffect(() => {
    const rafId = window.requestAnimationFrame(syncToTarget);
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      return () => window.cancelAnimationFrame(rafId);
    }
    const observer = new ResizeObserver(() => window.requestAnimationFrame(syncToTarget));
    observer.observe(container);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [containerRef, syncToTarget]);

  const findNearestKeyAtClientX = useCallback(
    (clientX: number): K | null => {
      let closestKey: K | null = null;
      let closestDistance = Number.POSITIVE_INFINITY;
      for (const key of keysRef.current) {
        const el = itemRefs.current[key];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (clientX >= rect.left && clientX <= rect.right) return key;
        const center = rect.left + rect.width / 2;
        const distance = Math.abs(clientX - center);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestKey = key;
        }
      }
      return closestKey;
    },
    [itemRefs],
  );

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const session = dragSessionRef.current;
      const container = containerRef.current;
      if (!session || !container || event.pointerId !== session.pointerId) return;

      const dxTotal = event.clientX - session.startX;
      if (!session.moved && Math.abs(dxTotal) < DRAG_THRESHOLD_PX) return;

      if (!session.moved) {
        session.moved = true;
        setIsDragging(true);
      }

      const nearestKey = findNearestKeyAtClientX(event.clientX);
      if (nearestKey !== null) {
        session.previewKey = nearestKey;
        setPullPreviewKey(nearestKey);
      }

      const targetItem = nearestKey !== null ? itemRefs.current[nearestKey] : null;
      const dropletWidth = targetItem ? targetItem.offsetWidth : session.initialWidth;
      const minLeft = trackPadding;
      const maxLeft = Math.max(minLeft, container.scrollWidth - trackPadding - dropletWidth);
      const nextLeft = Math.max(minLeft, Math.min(maxLeft, session.initialLeft + dxTotal));
      const velocity = event.clientX - session.lastX;
      session.lastX = event.clientX;
      const stretch = 1 + Math.min(0.14, Math.abs(velocity) * 0.008);

      setMetrics({ left: nextLeft, width: dropletWidth, scaleX: stretch, ready: true, visible: true });
    };

    const endDrag = (event: PointerEvent, commit: boolean) => {
      const session = dragSessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;
      const wasMoved = session.moved;
      const finalKey = session.previewKey;
      dragSessionRef.current = null;
      setIsPulling(false);
      setIsDragging(false);
      setPullPreviewKey(null);

      if (wasMoved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
        if (commit && finalKey !== null) onSelectRef.current?.(finalKey);
      }

      window.requestAnimationFrame(() => {
        const snapTarget = commit && finalKey !== null ? finalKey : targetKey;
        const measured = measureKey(snapTarget);
        if (measured && measured.width > 0) {
          setMetrics({ left: measured.left, width: measured.width, scaleX: 1, ready: true, visible: true });
        } else {
          setMetrics((prev) => ({ ...prev, scaleX: 1, visible: snapTarget !== null && prev.visible }));
        }
      });
    };

    const onMove = (e: PointerEvent) => handlePointerMove(e);
    const onUp = (e: PointerEvent) => endDrag(e, true);
    const onCancel = (e: PointerEvent) => endDrag(e, false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [containerRef, findNearestKeyAtClientX, itemRefs, measureKey, targetKey, trackPadding]);

  const handleTrackPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      const container = containerRef.current;
      if (!container) return;

      const hitKey = findNearestKeyAtClientX(event.clientX);
      const hitMeasured = measureKey(hitKey);
      const baseLeft = hitMeasured ? hitMeasured.left : metrics.left;
      const baseWidth = hitMeasured ? hitMeasured.width : metrics.width;

      dragSessionRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        lastX: event.clientX,
        initialLeft: baseLeft,
        initialWidth: baseWidth,
        moved: false,
        previewKey: hitKey,
      };

      setIsPulling(true);
      setPullPreviewKey(hitKey);

      if (hitMeasured && hitMeasured.width > 0) {
        setMetrics({ left: hitMeasured.left, width: hitMeasured.width, scaleX: 1.03, ready: true, visible: true });
      }
    },
    [containerRef, findNearestKeyAtClientX, measureKey, metrics.left, metrics.width],
  );

  const shouldSuppressClick = useCallback(() => suppressClickRef.current, []);

  return { metrics, isPulling, isDragging, pullPreviewKey, handleTrackPointerDown, shouldSuppressClick };
}
