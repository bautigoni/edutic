import { useState } from "react";
import { Eye, EyeOff, Plus } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import { Button } from "../../components/Button";
import type { Teacher, UserAccount } from "../../types";

function genUsername(name: string, existing: UserAccount[]) {
  const base = name.trim().split(" ")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
  let candidate = base; let i = 1;
  while (existing.some((u) => u.username === candidate)) candidate = `${base}${i++}`;
  return candidate;
}

export function SiteAdminTeachers() {
  const { auth, users, setUsers, teachers, setTeachers, classes } = useStore();
  const siteId = auth?.siteId;
  const myClasses = classes.filter((c) => c.siteId === siteId);
  const myTeachers = users.filter((u) => u.role === "teacher" && u.siteId === siteId);

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState<Record<string, boolean>>({});

  function createTeacher() {
    if (!name.trim()) return;
    const username = genUsername(name, users);
    const id = `teacher-${Date.now()}`;
    const newUser: UserAccount = {
      id, role: "teacher", name: name.trim(), username, password: "profe123",
      siteId, active: true, createdAt: new Date().toISOString().slice(0, 10),
    };
    const newTeacher: Teacher = { id, name: name.trim(), course: "—", siteId, classIds: [] };
    setUsers((curr) => [...curr, newUser]);
    setTeachers((curr) => [...curr, newTeacher]);
    setName(""); setCreating(false);
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Docentes</h1>
          <p>Creá profesores y consultá sus credenciales.</p>
        </div>
        <Button icon={<Plus size={20} />} onClick={() => setCreating((v) => !v)}>Crear docente</Button>
      </header>

      {creating && (
        <div className="admin-card admin-form admin-form-row">
          <label>
            Nombre completo
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Prof. Ana Suárez" autoFocus />
          </label>
          <Button onClick={createTeacher}>Guardar docente</Button>
        </div>
      )}

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Docente</th>
              <th>Clases asignadas</th>
              <th>Usuario</th>
              <th>Contraseña</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {myTeachers.length === 0 && <tr><td colSpan={5} className="empty">Aún no hay docentes.</td></tr>}
            {myTeachers.map((u) => {
              const show = showPw[u.id];
              const teacherClasses = myClasses.filter((c) => c.teacherIds.includes(u.id));
              const t = teachers.find((te) => te.id === u.id);
              return (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{teacherClasses.length === 0 ? <em>Sin clases</em> : teacherClasses.map((c) => c.name).join(", ")} {t?.course && t.course !== "—" ? <small>· {t.course}</small> : null}</td>
                  <td><code>{u.username}</code></td>
                  <td>
                    <code>{show ? u.password : "••••••••"}</code>
                    <button className="icon-btn" onClick={() => setShowPw((s) => ({ ...s, [u.id]: !show }))} aria-label="Mostrar/ocultar contraseña">
                      {show ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </td>
                  <td>{u.active ? <span className="pill pill-ok">Activo</span> : <span className="pill pill-muted">Inactivo</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
