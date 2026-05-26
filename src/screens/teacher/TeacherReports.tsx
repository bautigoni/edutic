import { Activity, AlertTriangle, Target, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { StatCard } from "../../components/StatCard";
import { useStore } from "../../context/StoreContext";
import { average } from "../../utils/progress";

export function TeacherReports() {
  const navigate = useNavigate();
  const { students, attempts, activities } = useStore();

  const avgProgress = average(students.map((student) => student.progress));
  const avgAccuracy = average(attempts.map((attempt) => attempt.accuracy));
  const avgTime = average(attempts.map((attempt) => attempt.timeSeconds));
  const completed = attempts.filter((attempt) => attempt.completed).length;

  const topStudents = [...students].sort((a, b) => b.progress - a.progress).slice(0, 3);
  const needsHelp = students.filter(
    (student) => student.progress < 30 || attempts.some((attempt) => attempt.studentId === student.id && attempt.accuracy < 70),
  );

  const skills = Array.from(new Set(activities.map((activity) => activity.skill)));
  const skillProgress = skills.map((skill) => {
    const skillAttempts = attempts.filter((attempt) => attempt.skill === skill);
    return { skill, acc: average(skillAttempts.map((attempt) => attempt.accuracy)), count: skillAttempts.length };
  });

  return (
    <main>
      <section className="screen-title">
        <div>
          <p className="section-kicker">Reportes</p>
          <h1>Avance del curso</h1>
          <p>Resumen visual de progreso, precisión y habilidades trabajadas.</p>
        </div>
        <Button variant="secondary" onClick={() => navigate("/teacher/dashboard")}>
          Volver
        </Button>
      </section>

      <section className="kpi-row">
        <StatCard label="Progreso medio" value={`${avgProgress}%`} icon={<TrendingUp size={20} />} />
        <StatCard label="Precisión media" value={`${avgAccuracy}%`} icon={<Target size={20} />} />
        <StatCard label="Tiempo medio" value={`${avgTime}s`} icon={<Activity size={20} />} />
        <StatCard label="Actividades hechas" value={completed} icon={<Activity size={20} />} />
        <StatCard label="Necesitan apoyo" value={needsHelp.length} icon={<AlertTriangle size={20} />} />
      </section>

      <section className="report-grid">
        <article className="panel report-card">
          <h3>Avance por habilidad</h3>
          <div className="report-stack">
            {skillProgress.map((item) => (
              <div key={item.skill} className="report-bar">
                <small>{item.skill}</small>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${item.acc}%` }} />
                </div>
                <small>{item.acc}%</small>
              </div>
            ))}
          </div>
        </article>

        <article className="panel report-card">
          <h3>Avance por alumno</h3>
          <div className="report-stack">
            {students.map((student) => (
              <div key={student.id} className="report-bar">
                <small>{student.name}</small>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${student.progress}%` }} />
                </div>
                <small>{student.progress}%</small>
              </div>
            ))}
          </div>
        </article>

        <article className="panel report-card">
          <h3>Alumnos destacados</h3>
          <ol className="ranking-list">
            {topStudents.map((student, index) => (
              <li key={student.id}>
                <span>#{index + 1} {student.name}</span>
                <strong>{student.progress}%</strong>
              </li>
            ))}
          </ol>
        </article>

        <article className="panel report-card">
          <h3>Necesitan apoyo</h3>
          {needsHelp.length === 0 ? (
            <p>El curso está al día. ¡Felicitaciones!</p>
          ) : (
            <ul className="ranking-list">
              {needsHelp.map((student) => (
                <li key={student.id}>
                  <span>{student.name}</span>
                  <strong>{student.progress}%</strong>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </main>
  );
}
