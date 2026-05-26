import { useState } from "react";
import { Eye, EyeOff, Plus } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import { Button } from "../../components/Button";
import type { Student, UserAccount } from "../../types";

function genUsername(name: string, existing: UserAccount[]) {
  const base = name.trim().split(" ")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
  let candidate = base;
  let i = 1;
  while (existing.some((u) => u.username === candidate)) {
    candidate = `${base}${i++}`;
  }
  return candidate;
}

export function SiteAdminStudents() {
  const { auth, users, setUsers, students, setStudents, classes, setClasses } = useStore();
  const siteId = auth?.siteId;
  const myClasses = classes.filter((c) => c.siteId === siteId);
  const myStudents = users.filter((u) => u.role === "student" && u.siteId === siteId);

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [classId, setClassId] = useState(myClasses[0]?.id ?? "");
  const [showPw, setShowPw] = useState<Record<string, boolean>>({});

  function createStudent() {
    if (!name.trim()) return;
    const username = genUsername(name, users);
    const id = `stu-${Date.now()}`;
    const newUser: UserAccount = {
      id, role: "student", name: name.trim(), username, password: "alumno123",
      siteId, classId: classId || undefined, active: true, createdAt: new Date().toISOString().slice(0, 10),
    };
    const cls = classes.find((c) => c.id === classId);
    const newStudent: Student = {
      id, name: name.trim(), grade: cls?.name ?? "—",
      siteId, classId: classId || undefined,
      avatar: "🙂", currentLevel: 1, points: 0, progress: 0,
      lastLogin: "—", unlockedBadges: [], unlockedTools: [], completedActivities: [],
    };
    setUsers((curr) => [...curr, newUser]);
    setStudents((curr) => [...curr, newStudent]);
    if (classId) {
      setClasses((curr) => curr.map((c) => c.id === classId ? { ...c, studentIds: [...c.studentIds, id] } : c));
    }
    setName(""); setCreating(false);
  }

  function changeClass(studentUserId: string, nextClassId: string) {
    setUsers((curr) => curr.map((u) => u.id === studentUserId ? { ...u, classId: nextClassId } : u));
    setStudents((curr) => curr.map((s) => s.id === studentUserId ? { ...s, classId: nextClassId, grade: classes.find((c) => c.id === nextClassId)?.name ?? s.grade } : s));
    setClasses((curr) => curr.map((c) => ({
      ...c,
      studentIds: c.id === nextClassId
        ? Array.from(new Set([...c.studentIds, studentUserId]))
        : c.studentIds.filter((id) => id !== studentUserId),
    })));
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Alumnos</h1>
          <p>Creá alumnos, asignalos a clases y consultá sus credenciales.</p>
        </div>
        <Button icon={<Plus size={20} />} onClick={() => setCreating((v) => !v)}>Crear alumno</Button>
      </header>

      {creating && (
        <div className="admin-card admin-form admin-form-row">
          <label>
            Nombre completo
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Juan Pérez" autoFocus />
          </label>
          <label>
            Clase
            <select value={classId} onChange={(e) => setClassId(e.target.value)}>
              <option value="">(sin clase)</option>
              {myClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <Button onClick={createStudent}>Guardar alumno</Button>
        </div>
      )}

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Alumno</th>
              <th>Clase</th>
              <th>Usuario</th>
              <th>Contraseña</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {myStudents.length === 0 && <tr><td colSpan={5} className="empty">Aún no hay alumnos.</td></tr>}
            {myStudents.map((u) => {
              const show = showPw[u.id];
              return (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>
                    <select value={u.classId ?? ""} onChange={(e) => changeClass(u.id, e.target.value)}>
                      <option value="">(sin clase)</option>
                      {myClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </td>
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
      <p className="admin-hint">
        ℹ️ Las contraseñas se asignan automáticamente como <code>alumno123</code> al crear (en demo). En producción podés cambiarlas.
      </p>
    </section>
  );
}
