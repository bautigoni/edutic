export function SkyScene({ variant = "full" }: { variant?: "full" | "light" | "gameplay" }) {
  return (
    <div className={`sky-scene sky-scene-${variant}`} aria-hidden="true">
      <div className="cloud cloud-1" />
      <div className="cloud cloud-2" />
      <div className="cloud cloud-3" />
      {variant === "full" && (
        <>
          <div className="cloud cloud-4" />
          <div className="cloud cloud-5" />
          <div className="sky-island sky-island-a" />
          <div className="sky-island sky-island-b" />
          <div className="sky-island sky-island-c" />
          <div className="sky-sparkle sparkle-1" />
          <div className="sky-sparkle sparkle-2" />
          <div className="sky-sparkle sparkle-3" />
        </>
      )}
      {variant === "gameplay" && (
        <>
          <div className="sky-sparkle sparkle-1" />
          <div className="sky-sparkle sparkle-2" />
          <div className="sky-sparkle sparkle-3" />
          <div className="sky-sparkle sparkle-4" />
        </>
      )}
    </div>
  );
}
