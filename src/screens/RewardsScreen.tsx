import { Button } from "../components/Button";
import { RewardCard } from "../components/RewardCard";
import type { Reward, Student } from "../types";

interface RewardsScreenProps {
  student: Student;
  rewards: Reward[];
  onBack: () => void;
}

export function RewardsScreen({ student, rewards, onBack }: RewardsScreenProps) {
  const unlockedIds = new Set([...student.unlockedBadges, ...student.unlockedTools]);

  return (
    <main className="page">
      <section className="screen-title">
        <div>
          <p className="section-kicker">Recompensas pedagogicas</p>
          <h1>Mis logros</h1>
          <p>Las recompensas celebran habilidades digitales, no tiempo conectado.</p>
        </div>
        <Button variant="secondary" onClick={onBack}>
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
        <h2>Herramientas digitales desbloqueables</h2>
        <div className="reward-grid">
          {rewards
            .filter((reward) => reward.type === "tool")
            .map((reward) => (
              <RewardCard key={reward.id} reward={reward} unlocked={reward.unlocked || unlockedIds.has(reward.id)} />
            ))}
        </div>
      </section>

      <section className="reward-section">
        <h2>Mini-desafios extra</h2>
        <div className="reward-grid">
          {rewards
            .filter((reward) => reward.type === "mini-challenge")
            .map((reward) => (
              <RewardCard key={reward.id} reward={reward} unlocked={reward.unlocked || unlockedIds.has(reward.id)} />
            ))}
        </div>
      </section>
    </main>
  );
}
