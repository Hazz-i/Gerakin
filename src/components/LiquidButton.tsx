import React, { useState } from 'react';

type Variant = 'primary' | 'outline' | 'secondary' | 'ghost';
type Size = 'default' | 'sm';

interface LiquidButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
}

export function LiquidButton({
  variant = 'primary',
  size = 'default',
  href,
  className = '',
  disabled,
  children,
  onClick,
  ...rest
}: LiquidButtonProps) {
  const [pressed, setPressed] = useState(false);

  const updateSpot = (event: React.PointerEvent<HTMLElement>) => {
    if (disabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty('--liquid-x', `${x.toFixed(1)}%`);
    event.currentTarget.style.setProperty('--liquid-y', `${y.toFixed(1)}%`);
  };

  const cls = `liquid-button liquid-button--${variant} ${size === 'sm' ? 'liquid-button--sm' : ''} ${className}`.trim();

  const pointerHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (!disabled && e.button === 0) {
        updateSpot(e);
        setPressed(true);
      }
    },
    onPointerMove: updateSpot,
    onPointerUp: () => setPressed(false),
    onPointerLeave: () => setPressed(false),
    onPointerCancel: () => setPressed(false),
  };

  if (href) {
    return (
      <a
        href={href}
        className={cls}
        data-liquid-pressed={pressed && !disabled ? 'true' : undefined}
        {...pointerHandlers}
        onClick={onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={rest.type ?? 'button'}
      disabled={disabled}
      className={cls}
      data-liquid-pressed={pressed && !disabled ? 'true' : undefined}
      {...pointerHandlers}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}
