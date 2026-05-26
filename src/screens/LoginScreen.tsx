import { FormEvent, useState } from "react";
import { ArrowRight, Building2, GraduationCap, ShieldCheck, Sparkles, SmilePlus, UserCog } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { MascotImage } from "../components/MascotImage";
import { useStore } from "../context/StoreContext";
import { eduticAssets } from "../utils/eduticAssets";
import { ROLE_HOME, ROLE_LABEL, authenticate, demoSession, sessionFromUser } from "../utils/auth";
import type { Role } from "../types";

const ROLE_PILLS: { role: Role; icon: typeof SmilePlus; tone: string }[] = [
  { role: "student", icon: SmilePlus, tone: "student" },
  { role: "teacher", icon: GraduationCap, tone: "teacher" },
  { role: "site-admin", icon: Building2, tone: "site-admin" },
  { role: "general-admin", icon: UserCog, tone: "general-admin" },
];

export function LoginScreen() {
  const navigate = useNavigate();
  const { setAuth, users, loginConfig } = useStore();
  const [role, setRole] = useState<Role>(loginConfig.defaultRole);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!username.trim() || !password.trim()) {
      setError("Escribí tu usuario y contraseña para ingresar.");
      return;
    }
    const user = authenticate(users, role, username, password);
    if (!user) {
      setError("Usuario o contraseña incorrectos para este rol.");
      return;
    }
    setAuth(sessionFromUser(user));
    navigate(ROLE_HOME[user.role]);
  }

  function startDemo(targetRole: Role) {
    const session = demoSession(targetRole, users);
    if (!session) {
      setError("No hay usuario demo para este rol.");
      return;
    }
    setAuth(session);
    navigate(ROLE_HOME[targetRole]);
  }

  return (
    <main className="login-screen" aria-label="Ingreso a EduTic">
      <div className="login-backdrop" aria-hidden="true" />
      <div className="login-inner">
        <aside className="login-mascots" aria-hidden="true">
          <div className="login-mascot login-mascot-left">
            <MascotImage
              src={eduticAssets.mascotFemaleWave}
              alt="Mascota EduTic femenina"
              size={300}
              animated
              hasWhiteBg={false}
              bubble={loginConfig.welcomeMessage}
            />
          </div>
          <div className="login-mascot login-mascot-right">
            <MascotImage
              src={eduticAssets.mascotMaleWave}
              alt="Mascota EduTic masculina"
              size={280}
              animated
            />
          </div>
        </aside>

        <section className="login-panel-wrap">
          <form className="login-panel" onSubmit={handleSubmit} noValidate>
            <div className="login-logo" aria-label="EduTic">
              Edu<span>Tic</span><i>★</i>
            </div>
            <h1>{loginConfig.title}</h1>
            <p>{loginConfig.subtitle}</p>

            <fieldset className="login-roles" aria-label="Elegí tu rol">
              <legend>Elegí tu rol</legend>
              <div className="login-role-grid">
                {ROLE_PILLS.map(({ role: r, icon: Icon, tone }) => (
                  <button
                    key={r}
                    type="button"
                    className={`role-pill role-${tone} ${role === r ? "active" : ""}`}
                    onClick={() => setRole(r)}
                    aria-pressed={role === r}
                  >
                    <Icon size={22} />
                    <span>{ROLE_LABEL[r]}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <label htmlFor="login-username">
              Código o usuario
              <input
                id="login-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Tu usuario"
                autoComplete="username"
              />
            </label>
            <label htmlFor="login-password">
              Contraseña
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                autoComplete="current-password"
              />
            </label>

            {error && <p className="inline-feedback" role="alert">{error}</p>}

            <div className="login-actions">
              <Button type="submit" className="login-submit" icon={<ArrowRight size={26} />}>
                Ingresar
              </Button>
              {loginConfig.showDemo && (
                <Button type="button" variant="soft" icon={<Sparkles size={22} />} onClick={() => setDemoOpen(true)}>
                  Entrar en modo demo
                </Button>
              )}
              {loginConfig.showRegister && (
                <Button type="button" variant="secondary">Registrarse</Button>
              )}
            </div>

            <div className="safe-note">
              <ShieldCheck size={18} />
              <span>{loginConfig.brandTagline}</span>
            </div>
          </form>
        </section>
      </div>

      {demoOpen && (
        <div className="modal-backdrop" onClick={() => setDemoOpen(false)}>
          <div className="modal demo-modal" role="dialog" aria-label="Elegir rol demo" onClick={(e) => e.stopPropagation()}>
            <h2>Elegí un rol demo</h2>
            <p>Entrá al instante con datos de muestra.</p>
            <div className="demo-grid">
              {ROLE_PILLS.map(({ role: r, icon: Icon, tone }) => (
                <button key={r} className={`demo-card demo-${tone}`} onClick={() => startDemo(r)}>
                  <Icon size={28} />
                  <strong>{ROLE_LABEL[r]}</strong>
                  <small>Entrar como {ROLE_LABEL[r].toLowerCase()}</small>
                </button>
              ))}
            </div>
            <Button variant="secondary" onClick={() => setDemoOpen(false)}>Cancelar</Button>
          </div>
        </div>
      )}
    </main>
  );
}
