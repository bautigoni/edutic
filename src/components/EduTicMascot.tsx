import type { CSSProperties } from "react";

export type MascotPose = "natural" | "wave" | "jump" | "proud" | "laptop";
export type MascotMood = "happy" | "thinking" | "cheer" | "calm";
export type MascotSize = "sm" | "md" | "lg" | "xl";
export type MascotVariant = "auto" | "white-bg" | "transparent";

const poseToFile: Record<MascotPose, string> = {
  natural: "/assets/edutic-art/mascot/mascot-natural.png",
  wave: "/assets/edutic-art/mascot/mascot-wave.png",
  jump: "/assets/edutic-art/mascot/mascot-jump.png",
  proud: "/assets/edutic-art/mascot/mascot-proud.png",
  laptop: "/assets/edutic-art/mascot/mascot-laptop.png",
};

// natural is the only one with a true alpha channel; everything else has a white background
const hasTransparentBg: Record<MascotPose, boolean> = {
  natural: true,
  wave: false,
  jump: false,
  proud: false,
  laptop: false,
};

interface EduTicMascotProps {
  pose?: MascotPose;
  size?: MascotSize | number;
  mood?: MascotMood;
  message?: string;
  position?: "inline" | "absolute" | "fixed";
  animated?: boolean;
  style?: CSSProperties;
  className?: string;
  bubbleSide?: "top" | "right" | "left";
  variant?: MascotVariant;
}

const sizeToPixels: Record<MascotSize, number> = {
  sm: 96,
  md: 160,
  lg: 240,
  xl: 320,
};

export function EduTicMascot({
  pose = "natural",
  size = "lg",
  mood = "happy",
  message,
  position = "inline",
  animated = true,
  style,
  className = "",
  bubbleSide = "top",
  variant = "auto",
}: EduTicMascotProps) {
  const pixelSize = typeof size === "number" ? size : sizeToPixels[size];
  const wrapperStyle: CSSProperties = {
    width: pixelSize,
    height: pixelSize,
    position: position === "inline" ? "relative" : position,
    ...style,
  };

  const treatAsWhiteBg = variant === "white-bg" || (variant === "auto" && !hasTransparentBg[pose]);
  const imgClass = `mascot-image ${treatAsWhiteBg ? "mascot-image-blend" : "mascot-image-alpha"}`;

  return (
    <div
      className={`mascot mascot-${typeof size === "string" ? size : "custom"} mascot-mood-${mood} mascot-pose-${pose} ${animated ? "mascot-animated" : ""} ${className}`}
      style={wrapperStyle}
      aria-label="Mascota EduTic"
      role="img"
    >
      {message && (
        <div className={`speech-bubble speech-${bubbleSide}`} role="status" aria-live="polite">
          {message}
        </div>
      )}
      <img src={poseToFile[pose]} alt="" className={imgClass} draggable={false} />
    </div>
  );
}
