import { ChevronDown, Gift, Globe2, Star, UserRound, Volume2, VolumeX } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export function TopNav() {
  const { activeStudent, settings, setSettings, setAuth } = useStore();
  const navigate = useNavigate();
  const muted = !settings.sounds;
  const displayName = activeStudent?.name ?? "Sofía";
  const avatar = activeStudent?.avatar ?? "🙂";
  const progress = activeStudent?.progress ?? 0;
  const points = activeStudent?.points ?? 0;

  function handleLogout() {
    setAuth(null);
    navigate("/login");
  }

  return (
    <header className="topbar">
      <button className="brand-button" onClick={() => navigate("/student/missions")} aria-label="Ir a Misiones">
        <span className="logo-text">
          Edu<span>Tic</span><i>★</i>
        </span>
      </button>
      <nav className="top-nav" aria-label="Secciones del alumno">
        <NavLink to="/student/missions" className={({ isActive }) => (isActive ? "active" : "")}>
          <Globe2 size={22} />
          Misiones
        </NavLink>
        <NavLink to="/student/rewards" className={({ isActive }) => (isActive ? "active" : "")}>
          <Gift size={22} />
          Logros
        </NavLink>
        <NavLink to="/student/profile" className={({ isActive }) => (isActive ? "active" : "")}>
          <UserRound size={22} />
          Mi cuenta
        </NavLink>
      </nav>
      <div className="top-user">
        <button
          className="audio-toggle"
          onClick={() => setSettings((current) => ({ ...current, sounds: !current.sounds }))}
          aria-pressed={muted}
          aria-label="Alternar audio"
        >
          {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
        </button>
        <div className="points-pill" aria-label={`Puntos ${points}`}>
          <Star size={24} fill="currentColor" />
          <strong>{points.toLocaleString("es-AR")}</strong>
        </div>
        <div className="world-progress-pill" aria-label={`Progreso ${progress}%`}>
          <span>🌳</span>
          <div>
            <strong>Bosque de teclas</strong>
            <small>{progress}%</small>
          </div>
          <i>
            <b style={{ width: `${Math.min(100, progress)}%` }} />
          </i>
        </div>
        <button className="avatar-chip" onClick={handleLogout} aria-label="Cerrar sesión">
          <span>{avatar}</span>
          <strong>{displayName.split(" ")[0]}</strong>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}
