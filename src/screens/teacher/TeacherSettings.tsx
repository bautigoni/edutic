import { Eraser, Save } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { useStore } from "../../context/StoreContext";

export function TeacherSettings() {
  const navigate = useNavigate();
  const { settings, setSettings, clearLocal } = useStore();
  const [saved, setSaved] = useState(false);

  function toggle<K extends keyof typeof settings>(key: K) {
    setSettings((current) => ({ ...current, [key]: !current[key] } as typeof current));
  }

  function update<K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function handleClear() {
    if (window.confirm("¿Borrar todos los datos locales? Esto reinicia alumnos, intentos, recompensas y plantillas.")) {
      clearLocal();
      navigate("/login");
    }
  }

  function flash() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  }

  return (
    <main>
      <section className="screen-title">
        <div>
          <p className="section-kicker">Configuración</p>
          <h1>Preferencias del curso</h1>
          <p>Cambios se guardan automáticamente en localStorage.</p>
        </div>
        <Button variant="secondary" onClick={() => navigate("/teacher/dashboard")}>
          Volver
        </Button>
      </section>

      {saved && (
        <div className="save-toast" role="status">
          Configuración guardada.
        </div>
      )}

      <section className="settings-grid">
        <label className="toggle-row stacked">
          Nombre del curso
          <input
            value={settings.courseName}
            onChange={(event) => {
              update("courseName", event.target.value);
              flash();
            }}
          />
        </label>

        <label className="toggle-row stacked">
          Grado
          <input
            value={settings.grade}
            onChange={(event) => {
              update("grade", event.target.value);
              flash();
            }}
          />
        </label>

        <div className="toggle-row">
          <div>
            <strong>Sonidos</strong>
            <div>Efectos suaves al completar.</div>
          </div>
          <button
            className="switch"
            aria-pressed={settings.sounds}
            onClick={() => {
              toggle("sounds");
              flash();
            }}
            aria-label="Sonidos"
          />
        </div>

        <div className="toggle-row">
          <div>
            <strong>Voz</strong>
            <div>Lee la consigna con Web Speech.</div>
          </div>
          <button
            className="switch"
            aria-pressed={settings.voice}
            onClick={() => {
              toggle("voice");
              flash();
            }}
            aria-label="Voz"
          />
        </div>

        <div className="toggle-row">
          <div>
            <strong>Texto grande</strong>
            <div>Tipografía ampliada para todo el alumnado.</div>
          </div>
          <button
            className="switch"
            aria-pressed={settings.largeText}
            onClick={() => {
              toggle("largeText");
              flash();
            }}
            aria-label="Texto grande"
          />
        </div>

        <div className="toggle-row">
          <div>
            <strong>Alto contraste</strong>
            <div>Para mayor legibilidad.</div>
          </div>
          <button
            className="switch"
            aria-pressed={settings.highContrast}
            onClick={() => {
              toggle("highContrast");
              flash();
            }}
            aria-label="Alto contraste"
          />
        </div>
      </section>

      <section className="panel history-panel">
        <h2>Datos locales</h2>
        <p>Restablecer borra alumnos, intentos, plantillas, asignaciones y recompensas guardadas en este navegador.</p>
        <div className="action-row">
          <Button variant="secondary" icon={<Save size={18} />} onClick={flash}>
            Confirmar guardado
          </Button>
          <Button variant="soft" icon={<Eraser size={18} />} onClick={handleClear}>
            Limpiar datos locales
          </Button>
        </div>
      </section>
    </main>
  );
}
