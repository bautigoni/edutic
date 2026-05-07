import { useCallback, useEffect, useMemo, useState } from "react";
import { Headphones, RotateCcw } from "lucide-react";
import { Button } from "../components/Button";
import { VisualKeyboard } from "../components/VisualKeyboard";
import { calculatePoints } from "../utils/progress";
import type { Activity, Attempt } from "../types";

interface ActivityScreenProps {
  activity: Activity;
  studentId: string;
  muted: boolean;
  onComplete: (attempt: Attempt) => void;
  onExit: () => void;
}

function parseCorrection(item: string) {
  const [starter, expected] = item.split("|");
  return { starter, expected };
}

export function ActivityScreen({ activity, studentId, muted, onComplete, onExit }: ActivityScreenProps) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [errors, setErrors] = useState(0);
  const [hits, setHits] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [feedback, setFeedback] = useState("Listo para empezar. Usa tu teclado fisico.");
  const [lastKey, setLastKey] = useState<string>();
  const [usedBackspace, setUsedBackspace] = useState(false);
  const [completed, setCompleted] = useState(false);

  const currentItem = activity.content[index] ?? activity.content[activity.content.length - 1];
  const correction = activity.type === "backspace-correction" ? parseCorrection(currentItem) : undefined;
  const expected = correction?.expected ?? currentItem;
  const visualTarget = activity.type === "letter-finder" ? currentItem : expected;

  const totalExpectedLength = useMemo(() => {
    if (activity.type === "backspace-correction") {
      return activity.content.reduce((sum, item) => sum + parseCorrection(item).expected.length, 0);
    }
    if (activity.type === "letter-finder") return activity.content.length;
    return activity.content.reduce((sum, item) => sum + item.length, 0);
  }, [activity]);

  useEffect(() => {
    setIndex(0);
    setAnswer(activity.type === "backspace-correction" ? parseCorrection(activity.content[0]).starter : "");
    setErrors(0);
    setHits(0);
    setElapsed(0);
    setFeedback("Listo para empezar. Usa tu teclado fisico.");
    setLastKey(undefined);
    setUsedBackspace(false);
    setCompleted(false);
  }, [activity]);

  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  function speakPrompt() {
    if (muted || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${activity.title}. ${activity.prompt}`);
    utterance.lang = "es-AR";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }

  const finish = useCallback((nextHits: number, nextErrors: number, backspaceWasUsed = usedBackspace) => {
    const accuracy = Math.round((nextHits / Math.max(1, nextHits + nextErrors)) * 100);
    const pointsEarned = calculatePoints(accuracy, elapsed, nextErrors);
    setCompleted(true);
    onComplete({
      id: `att-${Date.now()}`,
      studentId,
      activityId: activity.id,
      date: new Date().toISOString().slice(0, 10),
      accuracy,
      timeSeconds: elapsed,
      errors: nextErrors,
      pointsEarned,
      completed: true,
      skill: activity.skill,
      usedBackspace: backspaceWasUsed,
    });
  }, [activity.id, activity.skill, elapsed, onComplete, studentId, usedBackspace]);

  const advanceTextActivity = useCallback((nextAnswer: string, nextHits: number, nextErrors: number, backspaceWasUsed = usedBackspace) => {
    if (nextAnswer !== expected) return;
    if (index + 1 >= activity.content.length) {
      finish(nextHits, nextErrors, backspaceWasUsed);
      return;
    }

    const nextIndex = index + 1;
    setIndex(nextIndex);
    setAnswer(
      activity.type === "backspace-correction"
        ? parseCorrection(activity.content[nextIndex]).starter
        : "",
    );
    setFeedback("Muy bien. Vamos con la siguiente.");
  }, [activity.content, activity.type, expected, finish, index, usedBackspace]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (completed || event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key;
      setLastKey(key);

      if (activity.type === "letter-finder") {
        if (key.toLowerCase() === currentItem.toLowerCase()) {
          const nextHits = hits + 1;
          setHits(nextHits);
          setFeedback("Bien encontrado. Segui asi.");
          if (index + 1 >= activity.content.length) {
            finish(nextHits, errors);
          } else {
            setIndex(index + 1);
          }
        } else if (key.length === 1) {
          setErrors((value) => value + 1);
          setFeedback("Casi. Mira la letra y busca esa tecla con calma.");
        }
        return;
      }

      if (key === "Backspace") {
        event.preventDefault();
        const nextAnswer = answer.slice(0, -1);
        const nextUsedBackspace = true;
        const nextHits =
          activity.type === "backspace-correction" && nextAnswer === expected
            ? hits + expected.length
            : hits;
        setUsedBackspace(true);
        setAnswer(nextAnswer);
        setHits(nextHits);
        setFeedback("Buen uso del borrador digital.");
        advanceTextActivity(nextAnswer, nextHits, errors, nextUsedBackspace);
        return;
      }

      if (key.length !== 1) return;
      event.preventDefault();

      const nextAnswer = `${answer}${key.toLowerCase()}`;
      const expectedChar = expected[nextAnswer.length - 1]?.toLowerCase();
      const isCorrectChar = key.toLowerCase() === expectedChar;
      const nextErrors = isCorrectChar ? errors : errors + 1;
      const nextHits = isCorrectChar ? hits + 1 : hits;

      setAnswer(nextAnswer);
      setHits(nextHits);
      setErrors(nextErrors);
      setFeedback(isCorrectChar ? "Correcto." : "Revisa y borra si hace falta. Equivocarse ayuda a aprender.");
      advanceTextActivity(nextAnswer, nextHits, nextErrors);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activity,
    advanceTextActivity,
    answer,
    completed,
    currentItem,
    errors,
    expected,
    finish,
    hits,
    index,
    usedBackspace,
  ]);

  function retry() {
    setIndex(0);
    setAnswer(activity.type === "backspace-correction" ? parseCorrection(activity.content[0]).starter : "");
    setErrors(0);
    setHits(0);
    setElapsed(0);
    setFeedback("Nuevo intento. Esta vez buscamos hacerlo un poquito mejor.");
    setLastKey(undefined);
    setUsedBackspace(false);
    setCompleted(false);
  }

  const precision = Math.round((hits / Math.max(1, hits + errors)) * 100);
  const activeKey =
    activity.type === "letter-finder"
      ? currentItem
      : expected[answer.length] === " "
        ? " "
        : activity.type === "backspace-correction" && answer.length > expected.length
          ? "Backspace"
          : expected[answer.length];

  return (
    <main className="page activity-page">
      <section className="activity-shell">
        <div className="activity-header">
          <div>
            <p className="section-kicker">Nivel {activity.level}</p>
            <h1>{activity.title}</h1>
            <p>{activity.prompt}</p>
          </div>
          <div className="action-row">
            <Button icon={<Headphones size={20} />} variant="secondary" onClick={speakPrompt}>
              Escuchar consigna
            </Button>
            <Button variant="ghost" onClick={onExit}>
              Salir
            </Button>
          </div>
        </div>

        <div className="activity-workspace">
          <div className="target-card" aria-live="polite">
            <span>{activity.type === "letter-finder" ? "Letra objetivo" : "Escribi"}</span>
            <strong className={activity.type === "letter-finder" ? "big-letter" : "big-word"}>
              {visualTarget}
            </strong>
            {activity.type === "backspace-correction" && (
              <small>La respuesta empieza con un error para que practiques backspace.</small>
            )}
          </div>

          <div className="answer-card">
            <span>Tu respuesta</span>
            <div className="answer-box" tabIndex={0} aria-label="Area de respuesta con teclado fisico">
              {activity.type === "letter-finder" ? lastKey ?? "Presiona una tecla" : answer || "Empieza a escribir"}
            </div>
            <p className={`feedback ${errors > 0 ? "feedback-soft" : ""}`} aria-live="polite">
              {feedback}
            </p>
          </div>
        </div>

        <VisualKeyboard activeKey={activeKey} errorKey={lastKey && feedback.startsWith("Casi") ? lastKey : undefined} />

        <div className="activity-stats">
          <span>Aciertos: <strong>{hits}</strong></span>
          <span>Errores: <strong>{errors}</strong></span>
          <span>Tiempo: <strong>{elapsed}s</strong></span>
          <span>Precision: <strong>{precision}%</strong></span>
        </div>

        <div className="activity-footer">
          <small>Duracion sugerida: {activity.estimatedMinutes} minutos. Repetir no resta puntos.</small>
          <Button icon={<RotateCcw size={19} />} variant="secondary" onClick={retry}>
            Volver a intentar
          </Button>
        </div>
      </section>
      <span className="sr-only">Caracteres esperados en esta actividad: {totalExpectedLength}</span>
    </main>
  );
}
