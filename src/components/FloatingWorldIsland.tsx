import type { CSSProperties, MouseEventHandler } from "react";

interface FloatingWorldIslandProps {
  src: string;
  alt: string;
  destination?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Position as percentages on the parent stage. */
  x: number;
  y: number;
  /** Size in viewport-relative units (e.g. "22vw"). */
  size?: string;
  locked?: boolean;
  /** Phase offset to stagger the float animation between islands. */
  phase?: number;
  label?: string;
  className?: string;
}

/**
 * A transparent island PNG positioned absolutely on the home stage.
 * - Soft elliptical drop-shadow underneath.
 * - Gentle vertical float animation, with a `phase` offset so siblings don't move in lockstep.
 * - Hover scale + click ripple via CSS.
 * - Functional <button> wrapper for accessibility.
 */
export function FloatingWorldIsland({
  src,
  alt,
  destination,
  onClick,
  x,
  y,
  size = "22vw",
  locked = false,
  phase = 0,
  label,
  className = "",
}: FloatingWorldIslandProps) {
  const style: CSSProperties = {
    left: `${x}%`,
    top: `${y}%`,
    width: size,
    height: size,
    // CSS variable consumed by the keyframes for phased motion.
    ["--phase" as string]: `${phase}s`,
  };

  return (
    <button
      type="button"
      aria-label={alt}
      aria-disabled={locked}
      title={label ?? alt}
      onClick={onClick}
      data-destination={destination}
      className={`floating-world-island ${locked ? "is-locked" : ""} ${className}`}
      style={style}
    >
      <span className="island-shadow" aria-hidden="true" />
      <img src={src} alt="" className="island-png" draggable={false} />
      {label && <span className="island-label">{label}</span>}
      {locked && <span className="island-lock" aria-hidden="true">🔒</span>}
    </button>
  );
}
