import { ArrowLeft, Check, Lock, Play, Star } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { EduTicMascot } from "../../components/EduTicMascot";
import { useStore } from "../../context/StoreContext";

// 6 level pedestal anchors on world-levels-bg
const LEVEL_ANCHORS: { x: number; y: number }[] = [
  { x: 18, y: 70 },
  { x: 32, y: 50 },
  { x: 50, y: 38 },
  { x: 50, y: 70 },
  { x: 68, y: 50 },
  { x: 82, y: 70 },
];

export function WorldScreen() {
  const { worldId } = useParams();
  const navigate = useNavigate();
  const { worlds, levels, activities, activeStudent, attempts } = useStore();
  const world = worlds.find((item) => item.id === worldId) ?? worlds[0];
  if (!activeStudent || !world) return null;

  const worldLevels = levels.filter((level) => level.worldId === world.id);
  const completed = new Set(activeStudent.completedActivities);
  const completedCount = worldLevels.filter((level) => completed.has(level.activityId)).length;
  const worldProgress = Math.round((completedCount / Math.max(1, worldLevels.length)) * 100);

  function stateFor(activityId: string, levelId: number): "completed" | "current" | "locked" {
    if (completed.has(activityId)) return "completed";
    if (levelId <= activeStudent!.currentLevel) return "current";
    return "locked";
  }

  function levelStars(activityId: string) {
    const own = attempts.filter((a) => a.activityId === activityId && a.studentId === activeStudent!.id);
    if (!own.length) return 0;
    const acc = Math.max(...own.map((a) => a.accuracy));
    if (acc >= 90) return 3;
    if (acc >= 75) return 2;
    return 1;
  }

  function open(activityId: string, state: "completed" | "current" | "locked") {
    if (state === "locked") {
      window.alert("Completá los niveles anteriores para desbloquear esta isla.");
      return;
    }
    navigate(`/student/activity/${activityId}`);
  }

  const currentLevel = worldLevels.find((l) => stateFor(l.activityId, l.id) === "current") ?? worldLevels[0];
  const currentIdx = worldLevels.findIndex((l) => l.id === currentLevel?.id);
  const mascotAnchor = LEVEL_ANCHORS[currentIdx] ?? LEVEL_ANCHORS[0];

  return (
    <main className="world-page" aria-label={world.name}>
      <div className="map-stage" role="img" aria-label={`Mapa de ${world.name}`}>
        <div className="map-bg map-bg-world" />
        <div className="map-overlay" aria-hidden="true" />

        <header className="world-top-bar">
          <Button variant="secondary" icon={<ArrowLeft size={18} />} onClick={() => navigate("/student/missions")}>
            Volver a misiones
          </Button>
          <div className="world-title">
            <h1>{world.name}</h1>
            <p>{world.description}</p>
          </div>
          <div className="world-progress-chip">
            <strong>{worldProgress}%</strong>
            <small>{completedCount}/{worldLevels.length} niveles</small>
          </div>
        </header>

        {worldLevels.map((level, idx) => {
          const state = stateFor(level.activityId, level.id);
          const activity = activities.find((a) => a.id === level.activityId);
          const anchor = LEVEL_ANCHORS[idx] ?? LEVEL_ANCHORS[LEVEL_ANCHORS.length - 1];
          const stars = levelStars(level.activityId);
          return (
            <button
              key={level.id}
              type="button"
              className={`map-level map-level-${state}`}
              style={{ left: `${anchor.x}%`, top: `${anchor.y}%` }}
              onClick={() => activity && open(activity.id, state)}
              aria-label={`Nivel ${level.id} – ${level.name}`}
            >
              <span className="level-num">{state === "completed" ? <Check size={20} /> : state === "locked" ? <Lock size={18} /> : level.id}</span>
              <strong>{level.name}</strong>
              <div className="level-stars" aria-label={`${stars} estrellas`}>
                {[0, 1, 2].map((i) => <Star key={i} size={14} fill={i < stars ? "currentColor" : "none"} />)}
              </div>
              {state === "current" && <em><Play size={12} fill="currentColor" /> Jugar</em>}
            </button>
          );
        })}

        <div
          className="map-mascot"
          style={{ left: `${mascotAnchor.x}%`, top: `${mascotAnchor.y - 14}%` }}
          aria-hidden="true"
        >
          <EduTicMascot pose="natural" size={180} animated />
        </div>
      </div>
    </main>
  );
}
