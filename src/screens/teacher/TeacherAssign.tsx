import { ClipboardCheck, Save } from "lucide-react";
import { FormEvent, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { useStore } from "../../context/StoreContext";
import type { Difficulty, TeacherAssignment } from "../../types";

export function TeacherAssign() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { students, activities, assignments, setAssignments } = useStore();

  const [target, setTarget] = useState<"curso" | string>(params.get("student") ?? "curso");
  const [activityId, setActivityId] = useState(activities[0].id);
  const [difficulty, setDifficulty] = useState<Difficulty>("inicial");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const assignment: TeacherAssignment = {
      id: `asg-${Date.now()}`,
      target: target === "curso" ? "curso" : target,
      studentId: target === "curso" ? undefined : target,
      activityId,
      difficulty,
      date: new Date().toISOString().slice(0, 10),
      note,
    };
    setAssignments([assignment, ...assignments]);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <main>
      <section className="screen-title">
        <div>
          <p className="section-kicker">Asignar actividad</p>
          <h1>Crear asignación</h1>
          <p>Elegí un alumno o el curso completo y una actividad. Se guarda en localStorage.</p>
        </div>
        <Button variant="secondary" onClick={() => navigate("/teacher/dashboard")}>
          Volver
        </Button>
      </section>

      {saved && (
        <div className="save-toast" role="status">
          Asignación guardada.
        </div>
      )}

      <form className="panel" onSubmit={handleSubmit}>
        <div className="assign-grid">
          <label>
            Destinatario
            <select value={target} onChange={(event) => setTarget(event.target.value)}>
              <option value="curso">Curso completo</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} · {student.grade}
                </option>
              ))}
            </select>
          </label>

          <label>
            Actividad
            <select value={activityId} onChange={(event) => setActivityId(event.target.value)}>
              {activities.map((activity) => (
                <option key={activity.id} value={activity.id}>
                  {activity.title} · Nivel {activity.level}
                </option>
              ))}
            </select>
          </label>

          <label>
            Dificultad
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}>
              <option value="inicial">Inicial</option>
              <option value="media">Media</option>
              <option value="avanzada">Avanzada</option>
            </select>
          </label>

          <label>
            Nota para el alumno
            <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ej: practicá con calma" />
          </label>
        </div>

        <div className="action-row form-actions">
          <Button type="submit" icon={<Save size={18} />}>
            Guardar asignación
          </Button>
          <Button variant="secondary" type="button" onClick={() => navigate("/teacher/dashboard")}>
            Cancelar
          </Button>
        </div>
      </form>

      <section className="panel history-panel">
        <div className="side-heading">
          <h2>Asignaciones recientes</h2>
          <ClipboardCheck size={20} />
        </div>
        {assignments.length === 0 ? (
          <p>Todavía no hay asignaciones guardadas.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Destinatario</th>
                  <th>Actividad</th>
                  <th>Dificultad</th>
                  <th>Nota</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => {
                  const activity = activities.find((item) => item.id === assignment.activityId);
                  const destination =
                    assignment.target === "curso"
                      ? "Curso completo"
                      : students.find((student) => student.id === assignment.studentId)?.name ?? assignment.studentId;
                  return (
                    <tr key={assignment.id}>
                      <td>{assignment.date}</td>
                      <td>{destination}</td>
                      <td>{activity?.title ?? assignment.activityId}</td>
                      <td>{assignment.difficulty}</td>
                      <td>{assignment.note ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
