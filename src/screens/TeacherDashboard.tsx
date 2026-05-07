import { Edit3, Eye, TrendingUp, Users } from "lucide-react";
import { Button } from "../components/Button";
import { ProgressBar } from "../components/ProgressBar";
import { StatCard } from "../components/StatCard";
import { activities } from "../data/mockData";
import { average, frequentErrors, reinforcementSkill } from "../utils/progress";
import type { Attempt, Student } from "../types";

interface TeacherDashboardProps {
  students: Student[];
  attempts: Attempt[];
  onStudent: (studentId: string) => void;
  onTemplates: () => void;
}

export function TeacherDashboard({ students, attempts, onStudent, onTemplates }: TeacherDashboardProps) {
  const avgProgress = average(students.map((student) => student.progress));
  const avgAccuracy = average(attempts.map((attempt) => attempt.accuracy));
  const completed = attempts.filter((attempt) => attempt.completed).length;
  const needsHelp = students.filter((student) => student.progress < 35).length;

  const rankedByProgress = [...students].sort((a, b) => b.progress - a.progress).slice(0, 3);
  const rankedByAccuracy = [...students]
    .map((student) => ({
      student,
      accuracy: average(attempts.filter((attempt) => attempt.studentId === student.id).map((attempt) => attempt.accuracy)),
    }))
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 3);

  return (
    <main className="page teacher-page">
      <section className="screen-title">
        <div>
          <p className="section-kicker">Dashboard docente</p>
          <h1>Vista general del curso</h1>
          <p>Datos mockeados pensados para interpretar progreso, precision y habilidades a reforzar.</p>
        </div>
        <Button icon={<Edit3 size={19} />} onClick={onTemplates}>
          Editar plantillas
        </Button>
      </section>

      <section className="stats-row">
        <StatCard icon={<TrendingUp />} label="Progreso promedio" value={`${avgProgress}%`} />
        <StatCard label="Precision promedio" value={`${avgAccuracy}%`} />
        <StatCard label="Actividades completadas" value={completed} />
        <StatCard icon={<Users />} label="Necesitan refuerzo" value={needsHelp} />
      </section>

      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h2>Estudiantes</h2>
            <p>El ranking interno queda visible solo para docentes.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Nivel</th>
                <th>Progreso</th>
                <th>Precision</th>
                <th>Tiempo</th>
                <th>Completadas</th>
                <th>Ultima conexion</th>
                <th>Errores frecuentes</th>
                <th>Reforzar</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const studentAttempts = attempts.filter((attempt) => attempt.studentId === student.id);
                const precision = average(studentAttempts.map((attempt) => attempt.accuracy));
                const time = average(studentAttempts.map((attempt) => attempt.timeSeconds));
                return (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.currentLevel}</td>
                    <td>
                      <ProgressBar value={student.progress} />
                    </td>
                    <td>{precision || 0}%</td>
                    <td>{time || 0}s</td>
                    <td>{student.completedActivities.length}/{activities.length}</td>
                    <td>{student.lastLogin}</td>
                    <td>{frequentErrors(studentAttempts)}</td>
                    <td>{reinforcementSkill(student, attempts)}</td>
                    <td>
                      <Button icon={<Eye size={16} />} variant="soft" onClick={() => onStudent(student.id)}>
                        Ver
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid two-col">
        <article className="panel">
          <h2>Ranking interno: mayor progreso</h2>
          <ol className="ranking-list">
            {rankedByProgress.map((student) => (
              <li key={student.id}>
                <span>{student.name}</span>
                <strong>{student.progress}%</strong>
              </li>
            ))}
          </ol>
        </article>
        <article className="panel">
          <h2>Ranking interno: mayor precision</h2>
          <ol className="ranking-list">
            {rankedByAccuracy.map(({ student, accuracy }) => (
              <li key={student.id}>
                <span>{student.name}</span>
                <strong>{accuracy}%</strong>
              </li>
            ))}
          </ol>
        </article>
      </section>
    </main>
  );
}
