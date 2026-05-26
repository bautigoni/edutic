import { useState } from "react";
import { Activity, AlertTriangle, Crown, Eye, EyeOff, KeyRound, Target, TrendingUp, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { StatCard } from "../../components/StatCard";
import { useStore } from "../../context/StoreContext";
import { average, reinforcementSkill } from "../../utils/progress";

export function TeacherDashboard() {
  const navigate = useNavigate();
  const { auth, students, classes, users, attempts } = useStore();
  const teacherId = auth?.userId;
  const myClasses = classes.filter((c) => c.teacherIds.includes(teacherId ?? ""));
  const myClassIds = new Set(myClasses.map((c) => c.id));
  const myStudents = students.filter((s) => s.classId && myClassIds.has(s.classId));
  const [showCreds, setShowCreds] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const avgProgress = average(myStudents.map((s) => s.progress));
  const avgAccuracy = average(attempts.filter((a) => myStudents.some((s) => s.id === a.studentId)).map((a) => a.accuracy));
  const completed = attempts.filter((a) => a.completed && myStudents.some((s) => s.id === a.studentId)).length;
  const needsHelp = myStudents.filter((s) => {
    const own = attempts.filter((a) => a.studentId === s.id);
    return s.progress < 45 || average(own.map((a) => a.accuracy)) < 75;
  });

  return (
    <main className="teacher-dashboard" aria-label="Panel docente">
      <header className="teacher-header">
        <div>
          <h1>Panel docente</h1>
          <p>{auth?.name} · {myClasses.length} {myClasses.length === 1 ? "clase" : "clases"}</p>
        </div>
        <div className="teacher-filters">
          <Button variant="secondary" onClick={() => navigate("/teacher/assign")}>Asignar actividad</Button>
          <Button variant="soft" icon={<KeyRound size={18} />} onClick={() => setShowCreds((v) => !v)}>
            {showCreds ? "Ocultar credenciales" : "Ver usuarios y contraseñas"}
          </Button>
        </div>
      </header>

      <section className="kpi-row">
        <StatCard label="Alumnos" value={myStudents.length} icon={<Users size={28} />} />
        <StatCard label="Progreso promedio" value={`${avgProgress}%`} icon={<TrendingUp size={28} />} />
        <StatCard label="Precisión promedio" value={`${avgAccuracy}%`} icon={<Target size={28} />} />
        <StatCard label="Actividades completadas" value={completed} icon={<Activity size={28} />} />
        <StatCard label="Necesitan refuerzo" value={needsHelp.length} icon={<AlertTriangle size={28} />} />
      </section>

      <section className="teacher-main-grid">
        <article className="panel teacher-table-panel">
          <div className="side-heading">
            <h2>Mis alumnos</h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Clase</th>
                  <th>Progreso</th>
                  <th>Precisión</th>
                  <th>Última actividad</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {myStudents.length === 0 && (
                  <tr><td colSpan={6} className="empty">No tenés alumnos asignados todavía.</td></tr>
                )}
                {myStudents.map((student) => {
                  const own = attempts.filter((a) => a.studentId === student.id);
                  const accuracy = average(own.map((a) => a.accuracy));
                  const last = own[0]?.date ?? "Sin actividad";
                  return (
                    <tr key={student.id}>
                      <td>
                        <div className="student-cell">
                          <span>{student.avatar ?? "🙂"}</span>
                          <div>
                            <strong>{student.name}</strong>
                            <small>{student.grade}</small>
                          </div>
                        </div>
                      </td>
                      <td>{classes.find((c) => c.id === student.classId)?.name ?? "—"}</td>
                      <td>
                        <div className="mini-progress"><i style={{ width: `${student.progress}%` }} /></div>
                        <strong>{student.progress}%</strong>
                      </td>
                      <td>{accuracy}%</td>
                      <td>{last}</td>
                      <td>
                        <Button variant="secondary" onClick={() => navigate(`/teacher/students/${student.id}`)}>
                          Ver detalle
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>

        <aside className="panel ranking-panel" aria-label="Ranking interno (solo docente)">
          <h2><Crown size={20} /> Ranking de mis alumnos</h2>
          <ol className="ranking-block">
            {[...myStudents].sort((a, b) => b.points - a.points).map((s, idx) => (
              <li key={s.id}>
                <span>{idx + 1}</span>
                <b>{s.avatar ?? "🙂"}</b>
                <strong>{s.name}</strong>
                <em>{s.points} pts</em>
              </li>
            ))}
            {myStudents.length === 0 && <li className="empty">Sin datos aún.</li>}
          </ol>
          <p className="teacher-private-note">Visible solo para docentes.</p>
        </aside>
      </section>

      {showCreds && (
        <section className="panel">
          <h2><KeyRound size={20} /> Usuarios y contraseñas</h2>
          <p className="muted">Compartilas con los alumnos de tu clase. Tratá esta información con cuidado.</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Alumno</th><th>Clase</th><th>Usuario</th><th>Contraseña</th></tr>
              </thead>
              <tbody>
                {myStudents.map((s) => {
                  const user = users.find((u) => u.id === s.id);
                  if (!user) return null;
                  const r = revealed[s.id];
                  return (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{classes.find((c) => c.id === s.classId)?.name ?? "—"}</td>
                      <td><code>{user.username}</code></td>
                      <td>
                        <code>{r ? user.password : "••••••••"}</code>
                        <button className="icon-btn" onClick={() => setRevealed((p) => ({ ...p, [s.id]: !r }))}>
                          {r ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="panel teacher-help-strip">
        <h2>Habilidades a reforzar</h2>
        {needsHelp.length === 0 && <p className="muted">¡Todos los alumnos están avanzando bien!</p>}
        {needsHelp.map((student) => (
          <article key={student.id}>
            <strong>{student.name}</strong>
            <span>{reinforcementSkill(student, attempts)}</span>
          </article>
        ))}
      </section>
    </main>
  );
}
