import { CheckCircle2, Lock, Play } from "lucide-react";
import { Button } from "../components/Button";
import { ProgressBar } from "../components/ProgressBar";
import { levels } from "../data/mockData";
import { bestAttempt } from "../utils/progress";
import type { Activity, Attempt, Student } from "../types";

interface ProgressRouteProps {
  student: Student;
  attempts: Attempt[];
  activities: Activity[];
  onStart: (activityId: string) => void;
  onBack: () => void;
}

export function ProgressRoute({ student, attempts, activities, onStart, onBack }: ProgressRouteProps) {
  return (
    <main className="page">
      <section className="screen-title">
        <div>
          <p className="section-kicker">Recorrido lineal</p>
          <h1>Ruta de progreso</h1>
          <p>Cada nivel trabaja una habilidad concreta del teclado fisico.</p>
        </div>
        <Button variant="secondary" onClick={onBack}>
          Volver al panel
        </Button>
      </section>

      <div className="route-list">
        {levels.map((level) => {
          const activity = activities.find((item) => item.id === level.activityId);
          const completed = student.completedActivities.includes(level.activityId);
          const available = level.id <= student.currentLevel || completed;
          const best = activity ? bestAttempt(attempts, activity.id, student.id) : undefined;

          return (
            <article className={`route-card ${completed ? "completed" : ""} ${!available ? "locked" : ""}`} key={level.id}>
              <div className="route-index">
                {completed ? <CheckCircle2 /> : available ? <Play /> : <Lock />}
              </div>
              <div className="route-content">
                <span>Nivel {level.id}</span>
                <h2>{level.name}</h2>
                <p>{level.skill}</p>
                <div className="route-metrics">
                  <small>Estado: {completed ? "completado" : available ? "disponible" : "bloqueado"}</small>
                  <small>Mejor precision: {best ? `${best.accuracy}%` : "sin intentos"}</small>
                  <small>Mejor tiempo: {best ? `${best.timeSeconds}s` : "sin intentos"}</small>
                </div>
                {best && <ProgressBar value={best.accuracy} label="Mejor precision" />}
              </div>
              <Button disabled={!available || !activity} onClick={() => activity && onStart(activity.id)}>
                {completed ? "Repetir" : "Empezar"}
              </Button>
            </article>
          );
        })}
      </div>
    </main>
  );
}
