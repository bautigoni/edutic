import { Award, Lock, Sparkles, Wrench } from "lucide-react";
import type { Reward } from "../types";

interface RewardCardProps {
  reward: Reward;
  unlocked: boolean;
}

export function RewardCard({ reward, unlocked }: RewardCardProps) {
  const Icon = reward.type === "badge" ? Award : reward.type === "tool" ? Wrench : Sparkles;

  return (
    <article className={`reward-card ${unlocked ? "reward-unlocked" : "reward-locked"}`}>
      <div className="reward-icon" aria-hidden="true">
        {unlocked ? <Icon size={28} /> : <Lock size={26} />}
      </div>
      <div>
        <p>{reward.type === "badge" ? "Insignia" : reward.type === "tool" ? "Herramienta" : "Mini-desafio"}</p>
        <h3>{reward.name}</h3>
        <span>{reward.description}</span>
        {!unlocked && <small>{reward.unlockCondition}</small>}
      </div>
    </article>
  );
}
