import { BarChart3, ClipboardList, FileSliders, LayoutDashboard, LogOut, Settings, Users } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { EduTicMascot } from "./EduTicMascot";

const items = [
  { to: "/teacher/dashboard", label: "Resumen", icon: LayoutDashboard },
  { to: "/teacher/students/stu-1", label: "Alumnos", icon: Users },
  { to: "/teacher/assign", label: "Actividades", icon: ClipboardList },
  { to: "/teacher/templates", label: "Plantillas", icon: FileSliders },
  { to: "/teacher/reports", label: "Reportes", icon: BarChart3 },
  { to: "/teacher/settings", label: "Configuración", icon: Settings },
];

export function Sidebar() {
  const navigate = useNavigate();
  const { setAuth } = useStore();

  function logout() {
    setAuth(null);
    navigate("/login");
  }

  return (
    <aside className="sidebar" aria-label="Menú docente">
      <div className="sidebar-brand">
        <span className="logo-text">
          Edu<span>Tic</span><i>★</i>
        </span>
      </div>
      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.label} to={item.to} className={({ isActive }) => (isActive ? "sidebar-link active" : "sidebar-link")}>
              <Icon size={22} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="sidebar-mascot" aria-hidden="true">
        <EduTicMascot size="sm" animated={false} />
      </div>
      <button className="sidebar-link sidebar-logout" onClick={logout}>
        <LogOut size={20} />
        <span>Salir</span>
      </button>
    </aside>
  );
}
