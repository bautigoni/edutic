import { ArrowLeft } from "lucide-react";
import { Button } from "../components/Button";
import { ProgressBar } from "../components/ProgressBar";
import { StatCard } from "../components/StatCard";
import { average, frequentErrors, reinforcementSkill } from "../utils/progress";
import type { Attempt, Student } from "../types";

interface TeacherStudentDetailProps {
  student: Student;
  attempts: Attempt[];
  onBack: () => void;
}

export function TeacherStudentDetail({ student, attempts, onBack }: TeacherStudentDetailProps) {
  const studentAttempts = attempts.filter((attempt) => attempt.studentId === student.id);
  const accuracy = average(studentAttempts.map((attempt) => attempt.accuracy));
  const time = average(studentAttempts.map((attempt) => attempt.timeSeconds));
  const recommendation = reinforcementSkill(student, attempts);
  const achievedSkills = [...new Set(studentAttempts.filter((attempt) => attempt.completed).map((attempt) => attempt.skill))];

  return (
    <main className="page">
      <section className="screen-title">
        <div>
          <p className="section-kicker">Vista individual</p>
          <h1>{student.name}</h1>
          <p>{student.grade} · ultima conexion {student.lastLogin}</p>
        </div>
        <Button icon={<ArrowLeft size={18} />} variant="secondary" onClick={onBack}>
          Volver al curso
        </Button>
      </section>

      <section className="grid two-col">
        <article className="panel">
          <h2>Progreso total</h2>
          <ProgressBar value={student.progress} label="Aprendizaje" />
          <div className="stats-row compact">
            <StatCard label="Nivel actual" value={student.currentLevel} />
            <StatCard label="Completadas" value={student.completedActivities.length} />
            <StatCard label="Precision" value={`${accuracy || 0}%`} />
            <StatCard label="Tiempo" value={`${time || 0}s`} />
          </div>
        </article>

        <article className="panel recommendation">
          <h2>Recomendacion simple</h2>
          <strong>{recommendation}</strong>
          <p>Errores frecuentes: {frequentErrors(studentAttempts)}</p>
          <p>Habilidades logradas: {achievedSkills.length ? achievedSkills.join(", ") : "en progreso"}</p>
          <p>Habilidades a reforzar: {recommendation}</p>
        </article>
      </section>

      <section className="panel table-panel">
        <h2>Historial de intentos</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Actividad</th>
                <th>Precision</th>
                <th>Tiempo</th>
                <th>Errores</th>
                <th>Puntos</th>
                <th>Habilidad</th>
              </tr>
            </thead>
            <tbody>
              {studentAttempts.map((attempt) => (
                <tr key={attempt.id}>
                  <td>{attempt.date}</td>
                  <td>{attempt.activityId}</td>
                  <td>{attempt.accuracy}%</td>
                  <td>{attempt.timeSeconds}s</td>
                  <td>{attempt.errors}</td>
                  <td>{attempt.pointsEarned}</td>
                  <td>{attempt.skill}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
