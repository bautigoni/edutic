import { Check, Gift, Lock, Play, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { EduTicMascot } from "../../components/EduTicMascot";
import { useStore } from "../../context/StoreContext";

type MissionState = "completed" | "current" | "locked";

// Anchor positions for mission islands on the world map (percent of background)
const MISSION_ANCHORS: { x: number; y: number }[] = [
  { x: 18, y: 60 },
  { x: 42, y: 52 },
  { x: 60, y: 70 },
  { x: 78, y: 48 },
];

export function MissionsScreen() {
  const navigate = useNavigate();
  const { activeStudent, activities, worlds, attempts } = useStore();
  if (!activeStudent) return null;

  const featuredIds = ["letter-a1", "word-a1", "space-a1", "backspace-a1"];
  const featured = featuredIds
    .map((id) => activities.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  function stateFor(activityId: string): MissionState {
    if (activeStudent!.completedActivities.includes(activityId)) return "completed";
    if (activityId === "letter-a1") return activeStudent!.completedActivities.includes("letter-a1") ? "completed" : "current";
    // first uncompleted in the featured chain is the current one
    const firstUncompleted = featuredIds.find((id) => !activeStudent!.completedActivities.includes(id));
    if (firstUncompleted === activityId) return "current";
    return "locked";
  }

  const currentIndex = Math.max(0, featured.findIndex((a) => stateFor(a.id) === "current"));
  const totalAttempts = attempts.filter((a) => a.studentId === activeStudent.id).length;

  function openActivity(activityId: string, state: MissionState) {
    if (state === "locked") {
      window.alert("Esta misión se desbloquea cuando completes la anterior.");
      return;
    }
    navigate(`/student/activity/${activityId}`);
  }

  return (
    <main className="missions-page" aria-label="Misiones del alumno">
      <div className="map-stage" role="img" aria-label="Mapa de misiones EduTic">
        <div className="map-bg map-bg-missions" />
        <div className="map-overlay" aria-hidden="true" />

        {featured.map((activity, index) => {
          const state = stateFor(activity.id);
          const anchor = MISSION_ANCHORS[index] ?? MISSION_ANCHORS[MISSION_ANCHORS.length - 1];
          const Icon = state === "completed" ? Check : state === "locked" ? Lock : Play;
          return (
            <button
              key={activity.id}
              type="button"
              className={`map-mission map-mission-${state}`}
              style={{ left: `${anchor.x}%`, top: `${anchor.y}%` }}
              onClick={() => openActivity(activity.id, state)}
              aria-label={`${activity.title} – ${state}`}
            >
              <span className="mission-step">{index + 1}</span>
              <span className="mission-icon"><Icon size={22} fill={state === "current" ? "currentColor" : "none"} /></span>
              <strong>{activity.title}</strong>
              <small>{activity.skill}</small>
              {state === "current" && <em className="mission-tag">¡Tu misión!</em>}
            </button>
          );
        })}

        {/* Mascot anchored to the current mission */}
        <div
          className="map-mascot"
          style={{
            left: `${MISSION_ANCHORS[currentIndex]?.x ?? 50}%`,
            top: `${(MISSION_ANCHORS[currentIndex]?.y ?? 50) - 14}%`,
          }}
          aria-hidden="true"
        >
          <EduTicMascot pose="natural" size={180} animated />
        </div>

        {/* Floating UI overlays */}
        <aside className="map-side-panel glass-panel" aria-label="Misiones actuales">
          <h2><Sparkles size={18} /> Misiones actuales</h2>
          <ul>
            {featured.map((activity, index) => {
              const state = stateFor(activity.id);
              return (
                <li key={activity.id} className={state}>
                  <span className="num">{index + 1}</span>
                  <div>
                    <strong>{activity.title}</strong>
                    <small>{state === "completed" ? "Completado" : state === "current" ? "En progreso" : "Bloqueado"}</small>
                  </div>
                  <button onClick={() => openActivity(activity.id, state)} aria-label={`Abrir ${activity.title}`}>
                    {state === "locked" ? <Lock size={18} /> : state === "completed" ? <Check size={18} /> : <Play size={18} fill="currentColor" />}
                  </button>
                </li>
              );
            })}
          </ul>
          <Button className="wide-action" icon={<Gift size={22} />} onClick={() => navigate("/student/rewards")}>
            Ver recompensas
          </Button>
          <p className="map-side-hint"><Sparkles size={14} /> {totalAttempts} intentos guardados</p>
          <Button variant="soft" onClick={() => navigate(`/student/worlds/${worlds[0].id}`)}>
            Entrar a {worlds[0].name}
          </Button>
        </aside>
      </div>
    </main>
  );
}
