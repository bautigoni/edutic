import { ArrowLeft, ClipboardList } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { ProgressBar } from "../../components/ProgressBar";
import { StatCard } from "../../components/StatCard";
import { useStore } from "../../context/StoreContext";
import { average, frequentErrors, reinforcementSkill } from "../../utils/progress";

export function TeacherStudentDetail() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { students, attempts, activities } = useStore();
  const student = students.find((item) => item.id === studentId) ?? students[0];
  const mine = attempts.filter((attempt) => attempt.studentId === student.id);
  const accuracy = average(mine.map((attempt) => attempt.accuracy));
  const time = average(mine.map((attempt) => attempt.timeSeconds));
  const recommendation = reinforcementSkill(student, attempts);
  const achieved = [...new Set(mine.filter((attempt) => attempt.completed).map((attempt) => attempt.skill))];
  const supportRecommendations = [
    recommendation,
    accuracy < 80 ? "Necesita mejorar precisión" : "Puede avanzar al siguiente nivel",
    recommendation.toLowerCase().includes("espacio") ? "Practicar uso de espacio" : "Reforzar ubicación de letras",
  ];

  return (
    <main>
      <section className="screen-title">
        <div>
          <p className="section-kicker">Detalle individual</p>
          <h1>{student.name}</h1>
          <p>
            {student.grade} · Última conexión {student.lastLogin}
          </p>
        </div>
        <div className="action-row">
          <Button icon={<ArrowLeft size={18} />} variant="secondary" onClick={() => navigate("/teacher/dashboard")}>
            Volver al panel
          </Button>
          <Button icon={<ClipboardList size={18} />} onClick={() => navigate(`/teacher/assign?student=${student.id}`)}>
            Asignar actividad
          </Button>
        </div>
      </section>

      <section className="teacher-main-grid">
        <article className="panel">
          <h2>Progreso total</h2>
          <ProgressBar value={student.progress} label="Aprendizaje" />
          <div className="stats-row">
            <StatCard label="Nivel" value={student.currentLevel} />
            <StatCard label="Actividades" value={student.completedActivities.length} />
            <StatCard label="Precisión" value={`${accuracy}%`} />
            <StatCard label="Tiempo medio" value={`${time}s`} />
          </div>
        </article>

        <article className="panel recommendation">
          <h2>Habilidades y recomendaciones</h2>
          <p>Logradas: {achieved.length ? achieved.join(", ") : "en progreso"}</p>
          <p>A reforzar: {recommendation}</p>
          <p>Errores frecuentes: {frequentErrors(mine)}</p>
          <ul className="recommendation-list">
            {supportRecommendations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="panel history-panel">
        <h2>Historial de intentos</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Actividad</th>
                <th>Precisión</th>
                <th>Tiempo</th>
                <th>Errores</th>
                <th>Puntos</th>
                <th>Habilidad</th>
              </tr>
            </thead>
            <tbody>
              {mine.map((attempt) => {
                const activity = activities.find((item) => item.id === attempt.activityId);
                return (
                  <tr key={attempt.id}>
                    <td>{attempt.date}</td>
                    <td>{activity?.title ?? attempt.activityId}</td>
                    <td>{attempt.accuracy}%</td>
                    <td>{attempt.timeSeconds}s</td>
                    <td>{attempt.errors}</td>
                    <td>+{attempt.pointsEarned}</td>
                    <td>{attempt.skill}</td>
                  </tr>
                );
              })}
              {mine.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    Sin intentos aún. Asigná una actividad para empezar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
