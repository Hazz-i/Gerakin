import React from 'react';

export interface SliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number) => void;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
}

/**
 * YourClips-inspired minimal range slider:
 * no opaque background box, thin 3px track with dynamic active fill, crisp thumb.
 */
export const Slider: React.FC<SliderProps> = ({
  value,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  onChange,
  className = '',
  style,
  ...props
}) => {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 1;
  const clamped = Math.min(safeMax, Math.max(safeMin, Number.isFinite(value) ? value : safeMin));
  const pct = ((clamped - safeMin) / (safeMax - safeMin)) * 100;

  return (
    <input
      type="range"
      data-slot="slider"
      min={safeMin}
      max={safeMax}
      step={step}
      value={clamped}
      onChange={(e) => {
        onChange?.(e);
        onValueChange?.(Number(e.target.value));
      }}
      className={`workspace-range ${className}`.trim()}
      style={{
        ...style,
        ['--range-pct' as string]: `${pct.toFixed(2)}%`,
      }}
      {...props}
    />
  );
};
