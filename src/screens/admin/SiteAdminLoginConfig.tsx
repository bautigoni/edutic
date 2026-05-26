import { useStore } from "../../context/StoreContext";
import { Button } from "../../components/Button";
import { ROLE_LABEL } from "../../utils/auth";
import type { Role } from "../../types";

export function SiteAdminLoginConfig() {
  const { loginConfig, setLoginConfig } = useStore();

  function update<K extends keyof typeof loginConfig>(key: K, value: (typeof loginConfig)[K]) {
    setLoginConfig({ ...loginConfig, [key]: value });
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Configurar pantalla de ingreso</h1>
          <p>Ajustá los textos y opciones que verán los usuarios al entrar.</p>
        </div>
      </header>

      <div className="admin-card admin-form">
        <label>
          Título
          <input value={loginConfig.title} onChange={(e) => update("title", e.target.value)} />
        </label>
        <label>
          Subtítulo
          <input value={loginConfig.subtitle} onChange={(e) => update("subtitle", e.target.value)} />
        </label>
        <label>
          Mensaje de bienvenida de la mascota
          <input value={loginConfig.welcomeMessage} onChange={(e) => update("welcomeMessage", e.target.value)} />
        </label>
        <label>
          Tagline de marca
          <input value={loginConfig.brandTagline} onChange={(e) => update("brandTagline", e.target.value)} />
        </label>
        <label>
          Rol predeterminado
          <select value={loginConfig.defaultRole} onChange={(e) => update("defaultRole", e.target.value as Role)}>
            <option value="student">{ROLE_LABEL.student}</option>
            <option value="teacher">{ROLE_LABEL.teacher}</option>
            <option value="site-admin">{ROLE_LABEL["site-admin"]}</option>
            <option value="general-admin">{ROLE_LABEL["general-admin"]}</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={loginConfig.showDemo} onChange={(e) => update("showDemo", e.target.checked)} />
          Mostrar botón de Demo
        </label>
        <label className="check">
          <input type="checkbox" checked={loginConfig.showRegister} onChange={(e) => update("showRegister", e.target.checked)} />
          Mostrar botón Registrarse
        </label>
        <div className="admin-form-actions">
          <Button onClick={() => setLoginConfig({
            title: "Ingresá a EduTic", subtitle: "Comenzá tu aventura digital",
            welcomeMessage: "¡Hola! Vamos a explorar el teclado.", showDemo: true, showRegister: false,
            defaultRole: "student", brandTagline: "Plataforma educativa gamificada",
          })} variant="secondary">
            Restablecer
          </Button>
        </div>
      </div>
    </section>
  );
}
