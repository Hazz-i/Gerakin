import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import gsap from 'gsap';

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

export interface SelectFieldProps {
  id?: string;
  label?: string;
  ariaLabel?: string;
  title?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  size?: 'sm' | 'default';
  variant?: 'default' | 'accent' | 'inline';
  showHint?: boolean;
  className?: string;
}

/**
 * Unified, portal-rendered custom dropdown matching Gerakin's container, value,
 * and popover design across dark and light modes with GSAP open transition.
 */
export function SelectField({
  id,
  label,
  ariaLabel,
  title,
  value,
  onChange,
  options,
  placeholder = 'Pilih…',
  disabled = false,
  size = 'default',
  variant = 'default',
  showHint = false,
  className = '',
}: SelectFieldProps) {
  const autoId = React.useId();
  const fieldId = id ?? autoId;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    width: number;
    maxHeight: number;
    placeAbove: boolean;
  }>({
    top: 0,
    left: 0,
    width: 200,
    maxHeight: 280,
    placeAbove: false,
  });

  const selected = options.find((opt) => opt.value === value);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pad = 12;
    const spaceBelow = window.innerHeight - rect.bottom - pad;
    const spaceAbove = rect.top - pad;
    const menuWidth = Math.min(Math.max(rect.width, 180), window.innerWidth - pad * 2);
    const measuredH = menuRef.current?.offsetHeight ?? 0;
    const neededH = measuredH > 0 ? Math.min(measuredH, 280) : 220;
    const openBelow = spaceBelow >= neededH || spaceBelow >= spaceAbove;
    const alignRight =
      rect.left + menuWidth > window.innerWidth - pad ||
      (rect.right > window.innerWidth * 0.55 && menuWidth > rect.width);
    const preferredLeft = alignRight ? rect.right - menuWidth : rect.left;
    const left = Math.max(pad, Math.min(preferredLeft, window.innerWidth - menuWidth - pad));
    if (openBelow) {
      setPos({
        top: rect.bottom + 6,
        bottom: undefined,
        left,
        width: menuWidth,
        maxHeight: Math.max(120, Math.min(280, spaceBelow - 6)),
        placeAbove: false,
      });
    } else {
      setPos({
        top: undefined,
        bottom: window.innerHeight - rect.top + 6,
        left,
        width: menuWidth,
        maxHeight: Math.max(120, Math.min(280, spaceAbove - 6)),
        placeAbove: true,
      });
    }
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const menu = menuRef.current;
    if (menu && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(
        menu,
        { opacity: 0, y: pos.placeAbove ? 6 : -6, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.16, ease: 'power2.out', clearProps: 'transform' },
      );
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onScrollOrResize = () => updatePosition();
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [open, options.length]);

  return (
    <div className={`ui-select-wrap ${className}`.trim()}>
      {label && (
        <label htmlFor={fieldId} className="ui-select-label">
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={fieldId}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel ?? label}
        title={title}
        disabled={disabled}
        data-size={size}
        data-variant={variant}
        data-has-hint={showHint && selected?.hint ? 'true' : undefined}
        data-open={open ? 'true' : 'false'}
        className="ui-select-trigger"
        onClick={() => {
          if (disabled) return;
          if (!open) updatePosition();
          setOpen((v) => !v);
        }}
      >
        {showHint && selected?.hint ? (
          <span className="ui-select-value-stack">
            <span className="ui-select-value">{selected.label}</span>
            <span className="ui-select-subhint">{selected.hint}</span>
          </span>
        ) : (
          <span className="ui-select-value">
            {selected ? selected.label : placeholder}
          </span>
        )}
        <ChevronDown
          size={15}
          className={`ui-select-chevron ${open ? 'open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel ?? label}
            className="ui-select-popover"
            style={{
              position: 'fixed',
              top: pos.top,
              bottom: pos.bottom,
              left: pos.left,
              width: pos.width,
              maxHeight: pos.maxHeight,
            }}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  title={opt.hint}
                  className={`ui-select-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    if (opt.disabled) return;
                    onChange(opt.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                >
                  <span className="ui-select-item-copy">
                    <span className="ui-select-item-label">{opt.label}</span>
                    {opt.hint && <span className="ui-select-item-hint">{opt.hint}</span>}
                  </span>
                  {isSelected && <Check size={14} className="ui-select-check" aria-hidden="true" />}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
