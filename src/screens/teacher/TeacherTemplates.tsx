import { Save } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { useStore } from "../../context/StoreContext";
import type { TeacherTemplate } from "../../types";

export function TeacherTemplates() {
  const navigate = useNavigate();
  const { templates, setTemplates } = useStore();
  const [drafts, setDrafts] = useState<TeacherTemplate[]>(templates);
  const [saved, setSaved] = useState(false);

  function updateContent(id: string, value: string) {
    setDrafts((current) =>
      current.map((template) =>
        template.id === id
          ? {
              ...template,
              editableContent: value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
            }
          : template,
      ),
    );
  }

  function updateAssignedTo(id: string, assignedTo: TeacherTemplate["assignedTo"]) {
    setDrafts((current) => current.map((template) => (template.id === id ? { ...template, assignedTo } : template)));
  }

  function save() {
    setTemplates(drafts);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <main>
      <section className="screen-title">
        <div>
          <p className="section-kicker">Editor docente</p>
          <h1>Plantillas de actividades</h1>
          <p>Editá las letras, palabras, frases o correcciones que verán los alumnos.</p>
        </div>
        <div className="action-row">
          <Button variant="secondary" onClick={() => navigate("/teacher/dashboard")}>
            Volver
          </Button>
          <Button icon={<Save size={18} />} onClick={save}>
            Guardar plantillas
          </Button>
        </div>
      </section>

      {saved && (
        <div className="save-toast" role="status">
          Plantillas guardadas en localStorage.
        </div>
      )}

      <section className="template-grid">
        {drafts.map((template) => (
          <article className="panel template-card" key={template.id}>
            <h2>{template.title}</h2>
            <p>Tipo: {template.type}</p>
            <label>
              Contenido editable separado por coma
              <textarea
                value={template.editableContent.join(", ")}
                onChange={(event) => updateContent(template.id, event.target.value)}
                rows={5}
              />
            </label>
            <div className="segmented" role="group" aria-label={`Asignación de ${template.title}`}>
              <button
                type="button"
                className={template.assignedTo === "curso" ? "active" : ""}
                onClick={() => updateAssignedTo(template.id, "curso")}
              >
                Curso
              </button>
              <button
                type="button"
                className={template.assignedTo === "practica libre" ? "active" : ""}
                onClick={() => updateAssignedTo(template.id, "practica libre")}
              >
                Práctica libre
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
