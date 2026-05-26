import { Award, Lock, Sparkles, Wrench } from "lucide-react";
import type { Reward } from "../types";
import { art } from "../utils/assets";

interface RewardCardProps {
  reward: Reward;
  unlocked: boolean;
}

export function RewardCard({ reward, unlocked }: RewardCardProps) {
  const Icon = reward.type === "badge" ? Award : reward.type === "tool" ? Wrench : Sparkles;
  const label = reward.type === "badge" ? "Insignia" : reward.type === "tool" ? "Herramienta" : "Mini-desafío";
  const image = reward.asset ?? imageForReward(reward.id, reward.type);

  return (
    <article className={`reward-card ${unlocked ? "reward-unlocked" : "reward-locked"}`}>
      <div className="reward-icon" aria-hidden="true">
        {image ? (
          <img src={image} alt="" className="reward-icon-img" />
        ) : (
          <span className="reward-icon-fallback">{unlocked ? <Icon size={36} /> : <Lock size={32} />}</span>
        )}
        {!unlocked && <span className="reward-lock"><Lock size={18} /></span>}
      </div>
      <div className="reward-body">
        <p className="reward-kicker">{label}</p>
        <h3>{reward.name}</h3>
        <span>{reward.description}</span>
        {!unlocked && <small>{reward.unlockCondition}</small>}
      </div>
    </article>
  );
}

function imageForReward(id: string, type: Reward["type"]) {
  if (id.includes("space") || id.includes("safe") || id.includes("errors") || id.includes("shield")) return art.ui.rewardShield;
  if (id.includes("golden") || id.includes("key")) return art.ui.rewardKey;
  if (id.includes("backpack") || id.includes("mochila") || id.includes("eraser") || id.includes("bag")) return art.ui.rewardBackpack;
  if (id.includes("chest")) return art.ui.rewardChest;
  if (type === "mini-challenge") return art.ui.rewardChest;
  return art.ui.rewardMedal;
}
