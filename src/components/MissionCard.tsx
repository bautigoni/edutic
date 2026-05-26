import { Check, Keyboard, Lock, PenLine, Play, Space, Trash2 } from "lucide-react";

type MissionState = "completed" | "current" | "locked";

interface MissionCardProps {
  title: string;
  skill: string;
  state: MissionState;
  precision?: number;
  order?: number;
  actionLabel?: string;
  onAction?: () => void;
}

const icons = {
  "Encuentro letras": Keyboard,
  "Escribo palabras": PenLine,
  "Uso espacio": Space,
  "Borro y corrijo": Trash2,
};

export function MissionCard({ title, skill, state, precision, order, actionLabel, onAction }: MissionCardProps) {
  const Icon = icons[title as keyof typeof icons] ?? Keyboard;
  const stateLabel = state === "completed" ? "Completado" : state === "current" ? "En progreso" : "Bloqueado";

  return (
    <article className={`mission-card mission-${state}`}>
      <div className="mission-icon">
        {state === "completed" ? <Check size={30} /> : state === "locked" ? <Lock size={24} /> : <Icon size={26} />}
      </div>
      {order && <span className="mission-order">{order}</span>}
      <h3>{title}</h3>
      <p>{skill}</p>
      {precision !== undefined && <small>Precisión {precision}%</small>}
      <span className="mission-state">{stateLabel}</span>
      <button disabled={state === "locked"} onClick={onAction} aria-label={`${actionLabel ?? stateLabel} ${title}`}>
        {state === "current" && <Play size={18} fill="currentColor" />}
        {actionLabel ?? (state === "completed" ? "Repetir" : "Empezar")}
      </button>
    </article>
  );
}
