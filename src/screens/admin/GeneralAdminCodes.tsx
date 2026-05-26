import { useState } from "react";
import { Copy, KeyRound, Plus } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import { Button } from "../../components/Button";
import type { AccessCode, Role } from "../../types";
import { ROLE_LABEL } from "../../utils/auth";

function randomCode(role: Role) {
  const prefix = role === "site-admin" ? "SEDE" : role === "teacher" ? "PROFE" : "ALU";
  const part = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${part}`;
}

export function GeneralAdminCodes() {
  const { accessCodes, setAccessCodes, sites } = useStore();
  const [role, setRole] = useState<Role>("teacher");
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  function generate() {
    const next: AccessCode = {
      id: `ac-${Date.now()}`,
      code: randomCode(role),
      role,
      siteId: siteId || undefined,
      used: false,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
      note: note.trim() || undefined,
    };
    setAccessCodes((curr) => [next, ...curr]);
    setNote("");
  }

  function toggle(id: string) {
    setAccessCodes((curr) => curr.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(null), 1400);
    } catch {
      window.prompt("Copiá el código:", code);
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Códigos de acceso</h1>
          <p>Generá códigos para que los profesores y administradores de sede ingresen.</p>
        </div>
      </header>

      <div className="admin-card admin-form admin-form-row">
        <label>
          Rol
          <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="teacher">{ROLE_LABEL.teacher}</option>
            <option value="site-admin">{ROLE_LABEL["site-admin"]}</option>
          </select>
        </label>
        <label>
          Sede
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)}>
            <option value="">(sin sede)</option>
            {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label>
          Nota
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Opcional" />
        </label>
        <Button icon={<Plus size={18} />} onClick={generate}>Generar código</Button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Rol</th>
              <th>Sede</th>
              <th>Creado</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {accessCodes.length === 0 && (
              <tr><td colSpan={6} className="empty">Aún no hay códigos. Generá uno para empezar.</td></tr>
            )}
            {accessCodes.map((c) => {
              const site = sites.find((s) => s.id === c.siteId);
              return (
                <tr key={c.id} className={c.active ? "" : "row-inactive"}>
                  <td><code><KeyRound size={14} /> {c.code}</code></td>
                  <td>{ROLE_LABEL[c.role]}</td>
                  <td>{site?.name ?? "—"}</td>
                  <td>{c.createdAt}</td>
                  <td>
                    {c.used ? <span className="pill pill-muted">Usado</span> : c.active ? <span className="pill pill-ok">Activo</span> : <span className="pill pill-warn">Inactivo</span>}
                  </td>
                  <td className="row-actions">
                    <button onClick={() => copyCode(c.code)} className="icon-btn" aria-label="Copiar código">
                      <Copy size={16} /> {copied === c.code ? "¡Copiado!" : "Copiar"}
                    </button>
                    <button onClick={() => toggle(c.id)} className="icon-btn">{c.active ? "Desactivar" : "Activar"}</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
