import { Link } from "react-router-dom";
import { Users, GraduationCap, BookOpen, Settings as SettingsIcon } from "lucide-react";
import { useStore } from "../../context/StoreContext";

export function SiteAdminDashboard() {
  const { auth, users, classes, sites } = useStore();
  const siteId = auth?.siteId;
  const site = sites.find((s) => s.id === siteId);
  const myStudents = users.filter((u) => u.role === "student" && u.siteId === siteId);
  const myTeachers = users.filter((u) => u.role === "teacher" && u.siteId === siteId);
  const myClasses = classes.filter((c) => c.siteId === siteId);

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>{site?.name ?? "Sede"}</h1>
          <p>Resumen de tu sede y accesos rápidos.</p>
        </div>
      </header>
      <div className="admin-grid kpi-grid">
        <Link to="/admin-sede/alumnos" className="admin-card kpi-card">
          <Users size={32} />
          <strong>{myStudents.length}</strong>
          <span>Alumnos</span>
        </Link>
        <Link to="/admin-sede/docentes" className="admin-card kpi-card">
          <GraduationCap size={32} />
          <strong>{myTeachers.length}</strong>
          <span>Docentes</span>
        </Link>
        <Link to="/admin-sede/clases" className="admin-card kpi-card">
          <BookOpen size={32} />
          <strong>{myClasses.length}</strong>
          <span>Clases</span>
        </Link>
        <Link to="/admin-sede/login-config" className="admin-card kpi-card">
          <SettingsIcon size={32} />
          <strong>—</strong>
          <span>Configurar login</span>
        </Link>
      </div>
    </section>
  );
}
