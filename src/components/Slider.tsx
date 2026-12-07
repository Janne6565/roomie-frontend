import type { CSSProperties } from "react";

interface SliderProps {
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly onChange: (value: number) => void;
  readonly label: string;
  readonly className?: string;
}

/** Native range input styled as the design's slider (see .roomie-slider in index.css). */
export function Slider({ value, min, max, step = 1, onChange, label, className }: SliderProps) {
  const percent = ((value - min) / (max - min || 1)) * 100;
  return (
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={`roomie-slider ${className ?? ""}`}
      style={{ "--fill": `${percent}%` } as CSSProperties}
    />
  );
}
