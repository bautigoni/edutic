import { LogOut } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { ROLE_LABEL } from "../utils/auth";

interface AdminShellProps {
  variant: "general" | "site";
}

const NAVS = {
  general: [
    { to: "/admin-general", label: "Sedes", end: true },
    { to: "/admin-general/codes", label: "Códigos de acceso", end: false },
  ],
  site: [
    { to: "/admin-sede", label: "Resumen", end: true },
    { to: "/admin-sede/alumnos", label: "Alumnos", end: false },
    { to: "/admin-sede/docentes", label: "Docentes", end: false },
    { to: "/admin-sede/clases", label: "Clases", end: false },
    { to: "/admin-sede/login-config", label: "Configurar login", end: false },
  ],
};

export function AdminShell({ variant }: AdminShellProps) {
  const navigate = useNavigate();
  const { auth, setAuth, sites } = useStore();
  const items = NAVS[variant];

  function logout() {
    setAuth(null);
    navigate("/login");
  }

  const site = auth?.siteId ? sites.find((s) => s.id === auth.siteId) : undefined;

  return (
    <div className={`admin-shell admin-shell-${variant}`}>
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="logo-text">
            Edu<span>Tic</span><i>★</i>
          </span>
          <small>{variant === "general" ? "Panel de administración general" : "Panel de sede"}</small>
        </div>
        <nav className="admin-nav" aria-label="Navegación administrativa">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "admin-nav-link active" : "admin-nav-link")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button className="admin-nav-link admin-logout" onClick={logout}>
          <LogOut size={18} />
          <span>Cerrar sesión</span>
        </button>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <strong>{ROLE_LABEL[auth?.role ?? "general-admin"]}</strong>
            <span>{auth?.name ?? "—"}</span>
            {site && <em>· {site.name}</em>}
          </div>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
