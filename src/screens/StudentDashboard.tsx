import { Award, Map, PlayCircle, RotateCcw, Star } from "lucide-react";
import { Button } from "../components/Button";
import { ProgressBar } from "../components/ProgressBar";
import { StatCard } from "../components/StatCard";
import type { Reward, Student } from "../types";

interface StudentDashboardProps {
  student: Student;
  lastReward?: Reward;
  onContinue: () => void;
  onFreePractice: () => void;
  onRewards: () => void;
}

export function StudentDashboard({
  student,
  lastReward,
  onContinue,
  onFreePractice,
  onRewards,
}: StudentDashboardProps) {
  return (
    <main className="page student-dashboard">
      <section className="dashboard-hero">
        <div>
          <p className="section-kicker">Hola, {student.name}</p>
          <h1>Tu recorrido de habilidades digitales</h1>
          <p>
            Practica de a poco. Si te equivocas, podes borrar, repetir y volver a intentar.
          </p>
        </div>
        <div className="points-bubble" aria-label={`${student.points} puntos`}>
          <Star size={28} />
          <strong>{student.points}</strong>
          <span>puntos</span>
        </div>
      </section>

      <section className="grid two-col">
        <article className="panel calm-panel">
          <h2>Nivel actual</h2>
          <div className="level-number">{student.currentLevel}</div>
          <ProgressBar value={student.progress} label="Progreso de aprendizaje" />
          <div className="action-row">
            <Button icon={<PlayCircle size={20} />} onClick={onContinue}>
              Continuar recorrido
            </Button>
            <Button icon={<RotateCcw size={20} />} variant="secondary" onClick={onFreePractice}>
              Practica libre
            </Button>
          </div>
        </article>

        <article className="panel">
          <h2>Ultima recompensa</h2>
          <div className="reward-highlight">
            <Award size={34} />
            <div>
              <strong>{lastReward?.name ?? "Explorador de teclas"}</strong>
              <span>{lastReward?.description ?? "Tu primer paso para conocer el teclado."}</span>
            </div>
          </div>
          <Button icon={<Map size={20} />} variant="soft" onClick={onRewards}>
            Mis logros
          </Button>
        </article>
      </section>

      <section className="stats-row">
        <StatCard label="Actividades completadas" value={student.completedActivities.length} detail="sin ranking publico" />
        <StatCard label="Herramientas" value={student.unlockedTools.length} detail="ayudas desbloqueadas" />
        <StatCard label="Insignias" value={student.unlockedBadges.length} detail="habilidades logradas" />
      </section>
    </main>
  );
}
