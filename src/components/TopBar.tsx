import { Home, Volume2, VolumeX } from "lucide-react";
import { Button } from "./Button";

interface TopBarProps {
  onHome: () => void;
  muted: boolean;
  onToggleMuted: () => void;
}

export function TopBar({ onHome, muted, onToggleMuted }: TopBarProps) {
  return (
    <header className="topbar">
      <button className="brand-button" onClick={onHome} aria-label="Volver al inicio">
        <span className="brand-mark">E</span>
        <span>
          <strong>EDUTIC</strong>
          <small>Alfabetizacion digital</small>
        </span>
      </button>
      <nav>
        <Button icon={<Home size={18} />} variant="ghost" onClick={onHome}>
          Inicio
        </Button>
        <Button
          icon={muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          variant="soft"
          onClick={onToggleMuted}
          aria-pressed={muted}
        >
          {muted ? "Audio off" : "Audio on"}
        </Button>
      </nav>
    </header>
  );
}
