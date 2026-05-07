import { Save } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/Button";
import type { TeacherTemplate } from "../types";

interface TemplateEditorProps {
  templates: TeacherTemplate[];
  onSave: (templates: TeacherTemplate[]) => void;
  onBack: () => void;
}

export function TemplateEditor({ templates, onSave, onBack }: TemplateEditorProps) {
  const [drafts, setDrafts] = useState(templates);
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
    setDrafts((current) =>
      current.map((template) => (template.id === id ? { ...template, assignedTo } : template)),
    );
  }

  function save() {
    onSave(drafts);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <main className="page">
      <section className="screen-title">
        <div>
          <p className="section-kicker">Editor docente</p>
          <h1>Plantillas de actividades</h1>
          <p>Primera version simple: editar listas separadas por coma y elegir asignacion.</p>
        </div>
        <div className="action-row">
          <Button variant="secondary" onClick={onBack}>
            Volver
          </Button>
          <Button icon={<Save size={19} />} onClick={save}>
            Guardar actividad
          </Button>
        </div>
      </section>

      {saved && <div className="save-toast" role="status">Plantillas guardadas en localStorage.</div>}

      <section className="template-grid">
        {drafts.map((template) => (
          <article className="panel template-card" key={template.id}>
            <h2>{template.title}</h2>
            <p>Tipo: {template.type}</p>
            <label>
              Contenido editable
              <textarea
                value={template.editableContent.join(", ")}
                onChange={(event) => updateContent(template.id, event.target.value)}
                rows={5}
              />
            </label>
            <div className="segmented" role="group" aria-label={`Asignacion de ${template.title}`}>
              <button
                className={template.assignedTo === "curso" ? "active" : ""}
                onClick={() => updateAssignedTo(template.id, "curso")}
              >
                Curso
              </button>
              <button
                className={template.assignedTo === "practica libre" ? "active" : ""}
                onClick={() => updateAssignedTo(template.id, "practica libre")}
              >
                Practica libre
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
