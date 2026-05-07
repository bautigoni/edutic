import { Award, CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "../components/Button";
import { StatCard } from "../components/StatCard";
import type { ActivityResult } from "../types";

interface ResultScreenProps {
  result: ActivityResult;
  onRetry: () => void;
  onContinue: () => void;
  onRewards: () => void;
}

export function ResultScreen({ result, onRetry, onContinue, onRewards }: ResultScreenProps) {
  return (
    <main className="page result-page">
      <section className="result-panel">
        <CheckCircle2 className="result-check" size={52} />
        <h1>Muy bien.</h1>
        <p>
          {result.improvementLabel} Podes repetir para mejorar tu tiempo o seguir con el recorrido.
        </p>

        <div className="stats-row">
          <StatCard label="Precision" value={`${result.attempt.accuracy}%`} />
          <StatCard label="Tiempo" value={`${result.attempt.timeSeconds}s`} />
          <StatCard label="Errores" value={result.attempt.errors} />
          <StatCard label="Puntos ganados" value={`+${result.attempt.pointsEarned}`} />
        </div>

        <div className="skill-strip">
          <span>Habilidad trabajada</span>
          <strong>{result.activity.skill}</strong>
        </div>

        {result.unlockedReward && (
          <article className="unlock-banner">
            <Award size={34} />
            <div>
              <span>Recompensa desbloqueada</span>
              <strong>{result.unlockedReward.name}</strong>
              <p>{result.unlockedReward.description}</p>
            </div>
          </article>
        )}

        <div className="action-row center">
          <Button icon={<RotateCcw size={19} />} variant="secondary" onClick={onRetry}>
            Repetir actividad
          </Button>
          <Button onClick={onContinue}>Continuar</Button>
          <Button variant="soft" onClick={onRewards}>
            Ver logros
          </Button>
        </div>
      </section>
    </main>
  );
}
