import type { CSSProperties } from "react";

interface MascotImageProps {
  src: string;
  alt?: string;
  size?: number | string;
  className?: string;
  position?: "inline" | "absolute" | "fixed";
  animated?: boolean;
  /** Set true for PNGs that have a baked-in white background; we apply mix-blend-mode: multiply. */
  hasWhiteBg?: boolean;
  style?: CSSProperties;
  /** Optional floating bubble shown above the mascot. */
  bubble?: string;
}

/**
 * Lightweight wrapper around a mascot PNG.
 * - Preserves aspect ratio (object-fit: contain).
 * - Adds a soft drop-shadow.
 * - Optional idle floating animation.
 * - Optional mix-blend-mode for white-background PNGs (we never modify the source file).
 */
export function MascotImage({
  src,
  alt = "",
  size = 240,
  className = "",
  position = "inline",
  animated = true,
  hasWhiteBg = false,
  style,
  bubble,
}: MascotImageProps) {
  const sizeStr = typeof size === "number" ? `${size}px` : size;
  const wrapperStyle: CSSProperties = {
    width: sizeStr,
    height: sizeStr,
    position: position === "inline" ? "relative" : position,
    ...style,
  };

  return (
    <div className={`mascot-image-wrap ${className}`} style={wrapperStyle} aria-label={alt || undefined}>
      {bubble && (
        <div className="mascot-image-bubble" role="status" aria-live="polite">
          {bubble}
        </div>
      )}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={[
          "mascot-image-png",
          hasWhiteBg ? "mascot-image-blend" : "mascot-image-alpha",
          animated ? "mascot-image-float" : "",
        ].filter(Boolean).join(" ")}
      />
    </div>
  );
}
