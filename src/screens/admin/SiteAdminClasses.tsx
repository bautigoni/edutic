import { useState } from "react";
import { Plus } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import { Button } from "../../components/Button";
import type { ClassGroup } from "../../types";

export function SiteAdminClasses() {
  const { auth, classes, setClasses, users } = useStore();
  const siteId = auth?.siteId;
  const myClasses = classes.filter((c) => c.siteId === siteId);
  const myStudents = users.filter((u) => u.role === "student" && u.siteId === siteId);
  const myTeachers = users.filter((u) => u.role === "teacher" && u.siteId === siteId);

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("1.º Primaria");

  function createClass() {
    if (!name.trim()) return;
    const next: ClassGroup = {
      id: `class-${Date.now()}`,
      name: name.trim(), grade,
      siteId: siteId ?? "",
      teacherIds: [], studentIds: [],
    };
    setClasses((curr) => [...curr, next]);
    setName(""); setCreating(false);
  }

  function toggleStudent(classId: string, studentId: string) {
    setClasses((curr) => curr.map((c) => {
      if (c.id !== classId) return c;
      const has = c.studentIds.includes(studentId);
      return { ...c, studentIds: has ? c.studentIds.filter((id) => id !== studentId) : [...c.studentIds, studentId] };
    }));
  }
  function toggleTeacher(classId: string, teacherId: string) {
    setClasses((curr) => curr.map((c) => {
      if (c.id !== classId) return c;
      const has = c.teacherIds.includes(teacherId);
      return { ...c, teacherIds: has ? c.teacherIds.filter((id) => id !== teacherId) : [...c.teacherIds, teacherId] };
    }));
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Clases</h1>
          <p>Creá clases/cursos y asigná alumnos y docentes.</p>
        </div>
        <Button icon={<Plus size={20} />} onClick={() => setCreating((v) => !v)}>Crear clase</Button>
      </header>

      {creating && (
        <div className="admin-card admin-form admin-form-row">
          <label>
            Nombre
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: 3.º C" autoFocus />
          </label>
          <label>
            Grado
            <input value={grade} onChange={(e) => setGrade(e.target.value)} />
          </label>
          <Button onClick={createClass}>Guardar clase</Button>
        </div>
      )}

      <div className="admin-grid classes-grid">
        {myClasses.length === 0 && <p className="empty">Todavía no hay clases.</p>}
        {myClasses.map((c) => (
          <article key={c.id} className="admin-card class-card">
            <header>
              <h2>{c.name}</h2>
              <small>{c.grade}</small>
            </header>
            <section>
              <h3>Docentes</h3>
              <ul className="assignment-list">
                {myTeachers.map((t) => (
                  <li key={t.id}>
                    <label>
                      <input type="checkbox" checked={c.teacherIds.includes(t.id)} onChange={() => toggleTeacher(c.id, t.id)} />
                      {t.name}
                    </label>
                  </li>
                ))}
                {myTeachers.length === 0 && <em>Crea docentes primero.</em>}
              </ul>
            </section>
            <section>
              <h3>Alumnos</h3>
              <ul className="assignment-list">
                {myStudents.map((s) => (
                  <li key={s.id}>
                    <label>
                      <input type="checkbox" checked={c.studentIds.includes(s.id)} onChange={() => toggleStudent(c.id, s.id)} />
                      {s.name}
                    </label>
                  </li>
                ))}
                {myStudents.length === 0 && <em>Crea alumnos primero.</em>}
              </ul>
            </section>
          </article>
        ))}
      </div>
    </section>
  );
}
