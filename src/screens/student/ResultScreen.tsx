import { Award, CheckCircle2, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { StatCard } from "../../components/StatCard";
import type { ActivityResult } from "../../types";

export function ResultScreen() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState<ActivityResult | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    const raw = window.sessionStorage.getItem(`edutic.result.${attemptId}`);
    if (raw) setResult(JSON.parse(raw) as ActivityResult);
  }, [attemptId]);

  if (!result) {
    return (
      <main className="page result-page">
        <p>No encontramos el resultado. Volvé a tus misiones.</p>
        <Button onClick={() => navigate("/student/missions")}>Ir a misiones</Button>
      </main>
    );
  }

  return (
    <main className="page result-page">
      <section className="result-panel glass-panel">
        <CheckCircle2 className="result-check" size={56} />
        <h1>¡Muy bien!</h1>
        <p>{result.improvementLabel} Podés repetir para mejorar tu tiempo o seguir con el recorrido.</p>

        <div className="stats-row">
          <StatCard label="Precisión" value={`${result.attempt.accuracy}%`} />
          <StatCard label="Tiempo" value={`${result.attempt.timeSeconds}s`} />
          <StatCard label="Errores" value={result.attempt.errors} />
          <StatCard label="Puntos" value={`+${result.attempt.pointsEarned}`} />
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
          <Button
            icon={<RotateCcw size={18} />}
            variant="secondary"
            onClick={() => navigate(`/student/activity/${result.activity.id}`)}
          >
            Volver a intentar
          </Button>
          <Button onClick={() => navigate(`/student/worlds/${result.activity.worldId}`)}>Continuar</Button>
          <Button variant="soft" onClick={() => navigate("/student/rewards")}>
            Ver logros
          </Button>
        </div>
      </section>
    </main>
  );
}
