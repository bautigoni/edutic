import { ArrowLeft, Gift, LogOut, Map, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { EduTicMascot } from "../../components/EduTicMascot";
import { RewardCard } from "../../components/RewardCard";
import { useStore } from "../../context/StoreContext";

export function ProfileScreen() {
  const navigate = useNavigate();
  const { activeStudent, rewards, worlds, activities, setAuth } = useStore();
  if (!activeStudent) return null;

  const initials = activeStudent.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const currentWorld = worlds[0];
  const nextActivity = activities.find(
    (a) => a.worldId === currentWorld?.id && !activeStudent.completedActivities.includes(a.id),
  );
  const myBadges = rewards.filter(
    (reward) => reward.type === "badge" && activeStudent.unlockedBadges.includes(reward.id),
  );

  function logout() {
    setAuth(null);
    navigate("/login");
  }

  return (
    <main className="profile-page profile-immersive" aria-label="Mi cuenta">
      <div className="profile-stage">
        <div className="map-bg map-bg-sky" aria-hidden="true" />
        <div className="profile-content">
          <header className="profile-header">
            <Button icon={<ArrowLeft size={18} />} variant="secondary" onClick={() => navigate("/student/missions")}>
              Volver a misiones
            </Button>
            <Button icon={<LogOut size={18} />} variant="soft" onClick={logout}>
              Cerrar sesión
            </Button>
          </header>

          <section className="profile-hero glass-panel">
            <div className="profile-avatar" aria-hidden="true">{initials}</div>
            <div>
              <p className="profile-kicker">Mi cuenta</p>
              <h1>{activeStudent.name}</h1>
              <p>{activeStudent.grade}</p>
            </div>
            <div className="profile-hero-mascot" aria-hidden="true">
              <EduTicMascot pose="natural" size={140} animated />
            </div>
          </section>

          <section className="profile-cards">
            <article className="profile-info-card glass-panel">
              <h2><Map size={20} /> Mundo actual</h2>
              <p className="big">{currentWorld?.name ?? "—"}</p>
              {nextActivity && (
                <>
                  <h2><Sparkles size={20} /> Tu próxima misión</h2>
                  <p className="big">{nextActivity.title}</p>
                  <Button onClick={() => navigate(`/student/activity/${nextActivity.id}`)}>
                    Continuar misión
                  </Button>
                </>
              )}
            </article>

            <article className="profile-info-card glass-panel">
              <h2><Gift size={20} /> Mis insignias</h2>
              {myBadges.length === 0 ? (
                <p className="muted">Todavía no tenés insignias. ¡Completá una misión para conseguir la primera!</p>
              ) : (
                <div className="reward-grid reward-grid-compact">
                  {myBadges.map((reward) => (
                    <RewardCard key={reward.id} reward={reward} unlocked />
                  ))}
                </div>
              )}
              <Button variant="soft" onClick={() => navigate("/student/rewards")}>
                Ver mis recompensas
              </Button>
            </article>
          </section>
        </div>
      </div>
    </main>
  );
}
