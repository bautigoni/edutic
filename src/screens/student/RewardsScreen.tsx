import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { RewardCard } from "../../components/RewardCard";
import { useStore } from "../../context/StoreContext";

export function RewardsScreen() {
  const navigate = useNavigate();
  const { activeStudent, rewards } = useStore();
  if (!activeStudent) return null;

  const unlockedIds = new Set([...activeStudent.unlockedBadges, ...activeStudent.unlockedTools]);

  return (
    <main className="rewards-page page">
      <section className="screen-title">
        <div>
          <p className="section-kicker">Recompensas pedagógicas</p>
          <h1>Mis logros</h1>
          <p>Las recompensas celebran habilidades digitales, no tiempo conectado.</p>
        </div>
        <Button variant="secondary" icon={<ArrowLeft size={18} />} onClick={() => navigate("/student/missions")}>
          Volver
        </Button>
      </section>

      <section className="reward-section">
        <h2>Insignias por habilidades</h2>
        <div className="reward-grid">
          {rewards
            .filter((reward) => reward.type === "badge")
            .map((reward) => (
              <RewardCard key={reward.id} reward={reward} unlocked={reward.unlocked || unlockedIds.has(reward.id)} />
            ))}
        </div>
      </section>

      <section className="reward-section">
        <h2>Herramientas digitales</h2>
        <div className="reward-grid">
          {rewards
            .filter((reward) => reward.type === "tool")
            .map((reward) => (
              <RewardCard key={reward.id} reward={reward} unlocked={reward.unlocked || unlockedIds.has(reward.id)} />
            ))}
        </div>
      </section>
    </main>
  );
}
