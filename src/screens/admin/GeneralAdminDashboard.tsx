import { useState } from "react";
import { Building2, Plus, Power } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import { Button } from "../../components/Button";
import type { Site } from "../../types";

export function GeneralAdminDashboard() {
  const { sites, setSites, accessCodes, users, classes } = useStore();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");

  function createSite() {
    if (!name.trim()) return;
    const id = `site-${Date.now()}`;
    const next: Site = {
      id,
      name: name.trim(),
      city: city.trim() || undefined,
      code: `SEDE-${name.trim().split(" ")[0].toUpperCase()}-${String(sites.length + 1).padStart(2, "0")}`,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setSites((curr) => [...curr, next]);
    setName("");
    setCity("");
    setCreating(false);
  }

  function toggleSite(siteId: string) {
    setSites((curr) => curr.map((s) => (s.id === siteId ? { ...s, active: !s.active } : s)));
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Sedes</h1>
          <p>Administra las escuelas y centros conectados a EduTic.</p>
        </div>
        <Button icon={<Plus size={20} />} onClick={() => setCreating(true)}>
          Crear sede
        </Button>
      </header>

      {creating && (
        <div className="admin-card admin-form" role="dialog" aria-label="Crear sede">
          <h2>Nueva sede</h2>
          <label>
            Nombre
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Escuela N° 5 ..." autoFocus />
          </label>
          <label>
            Ciudad
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Buenos Aires" />
          </label>
          <div className="admin-form-actions">
            <Button variant="secondary" onClick={() => setCreating(false)}>Cancelar</Button>
            <Button onClick={createSite}>Guardar sede</Button>
          </div>
        </div>
      )}

      <div className="admin-grid sites-grid">
        {sites.map((site) => {
          const studentCount = users.filter((u) => u.role === "student" && u.siteId === site.id).length;
          const teacherCount = users.filter((u) => u.role === "teacher" && u.siteId === site.id).length;
          const classCount = classes.filter((c) => c.siteId === site.id).length;
          const codeCount = accessCodes.filter((c) => c.siteId === site.id && c.active).length;
          return (
            <article key={site.id} className={`admin-card site-card ${site.active ? "" : "inactive"}`}>
              <div className="site-card-head">
                <span className="site-icon"><Building2 size={28} /></span>
                <div>
                  <h2>{site.name}</h2>
                  <small>{site.city ?? "Sin ciudad"} · Código sede {site.code}</small>
                </div>
              </div>
              <ul className="site-card-meta">
                <li><strong>{studentCount}</strong> alumnos</li>
                <li><strong>{teacherCount}</strong> docentes</li>
                <li><strong>{classCount}</strong> clases</li>
                <li><strong>{codeCount}</strong> códigos activos</li>
              </ul>
              <div className="site-card-actions">
                <Button variant="secondary" onClick={() => toggleSite(site.id)} icon={<Power size={18} />}>
                  {site.active ? "Desactivar" : "Activar"}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
