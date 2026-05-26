import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, RotateCcw, Volume2, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { EduTicMascot } from "../../components/EduTicMascot";
import { VisualKeyboard } from "../../components/VisualKeyboard";
import { useStore } from "../../context/StoreContext";
import { bestAttempt, calculatePoints, calculateProgress, getRewardUnlock, improvementLabel } from "../../utils/progress";
import type { Attempt, KeyboardMode, Reward, Student } from "../../types";

function parseCorrection(item: string) {
  const [starter, expected] = item.split("|");
  return { starter, expected };
}

function mergeReward(student: Student, reward?: Reward): Student {
  if (!reward) return student;
  if (reward.type === "badge") {
    return { ...student, unlockedBadges: Array.from(new Set([...student.unlockedBadges, reward.id])) };
  }
  if (reward.type === "tool") {
    return { ...student, unlockedTools: Array.from(new Set([...student.unlockedTools, reward.id])) };
  }
  return student;
}

export function ActivityScreen() {
  const { activityId } = useParams();
  const navigate = useNavigate();
  const { activities, activeStudent, attempts, setAttempts, rewards, setRewards, setStudents, settings } = useStore();
  const activity = activities.find((item) => item.id === activityId);

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [errors, setErrors] = useState(0);
  const [hits, setHits] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [feedback, setFeedback] = useState("Listo para empezar. Usá tu teclado físico.");
  const [lastKey, setLastKey] = useState<string>();
  const [lastWasCorrect, setLastWasCorrect] = useState<boolean | undefined>();
  const [usedBackspace, setUsedBackspace] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [modeOverride, setModeOverride] = useState<KeyboardMode | undefined>();
  const finishedRef = useRef(false);

  const currentItem = activity?.content[index] ?? activity?.content[(activity?.content.length ?? 1) - 1] ?? "";
  const correction = activity?.type === "backspace-correction" ? parseCorrection(currentItem) : undefined;
  const expected = correction?.expected ?? currentItem;
  const visualTarget = activity?.type === "letter-finder" ? currentItem : expected;
  const keyboardMode: KeyboardMode = modeOverride ?? activity?.keyboardMode ?? "assisted";

  // Target key for the keyboard guide
  const targetKey: string | undefined = useMemo(() => {
    if (!activity) return undefined;
    if (activity.type === "letter-finder") return currentItem;
    if (activity.type === "space-practice") {
      const nextChar = expected[answer.length];
      return nextChar === " " ? " " : nextChar;
    }
    if (activity.type === "backspace-correction") {
      // If answer differs from expected at this position, the next thing to do is press backspace
      return "Backspace";
    }
    return expected[answer.length];
  }, [activity, currentItem, expected, answer]);

  useEffect(() => {
    if (!activity) return;
    setIndex(0);
    setAnswer(activity.type === "backspace-correction" ? parseCorrection(activity.content[0]).starter : "");
    setErrors(0); setHits(0); setElapsed(0);
    setFeedback("Listo para empezar. Usá tu teclado físico.");
    setLastKey(undefined); setLastWasCorrect(undefined);
    setUsedBackspace(false); setCompleted(false);
    finishedRef.current = false;
  }, [activity]);

  useEffect(() => {
    if (completed) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [completed]);

  const speakPrompt = useCallback(() => {
    if (!activity) return;
    if (!settings.voice || !("speechSynthesis" in window)) {
      setFeedback(`${activity.title}. ${activity.prompt}`); return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${activity.title}. ${activity.prompt}`);
    utterance.lang = "es-AR"; utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }, [activity, settings.voice]);

  const finish = useCallback(
    (nextHits: number, nextErrors: number, backspaceWasUsed: boolean) => {
      if (!activity || !activeStudent || finishedRef.current) return;
      finishedRef.current = true;
      const totalAttempts = Math.max(1, nextHits + nextErrors);
      const accuracy = Math.round((nextHits / totalAttempts) * 100);
      const previous = bestAttempt(attempts, activity.id, activeStudent.id);
      const tentativeAttempt: Attempt = {
        id: `att-${Date.now()}`, studentId: activeStudent.id, activityId: activity.id,
        date: new Date().toISOString().slice(0, 10),
        accuracy, timeSeconds: elapsed, errors: nextErrors, pointsEarned: 0, completed: true,
        skill: activity.skill, usedBackspace: backspaceWasUsed,
      };
      const unlockedReward = getRewardUnlock(activeStudent, tentativeAttempt, rewards);
      const isFirstCompletion = !activeStudent.completedActivities.includes(activity.id);
      const points = calculatePoints(accuracy, elapsed, nextErrors, previous?.timeSeconds, isFirstCompletion, Boolean(unlockedReward));
      const attempt: Attempt = { ...tentativeAttempt, pointsEarned: points };
      const nextAttempts = [attempt, ...attempts];
      setAttempts(nextAttempts);

      const completedActivities = Array.from(new Set([...activeStudent.completedActivities, activity.id]));
      const nextLevel = Math.min(6, Math.max(activeStudent.currentLevel, activity.level + 1));
      const withProgressBase: Student = {
        ...activeStudent,
        points: activeStudent.points + points, currentLevel: nextLevel, completedActivities,
        lastLogin: new Date().toISOString().slice(0, 10),
      };
      const withReward = mergeReward(withProgressBase, unlockedReward);
      const nextStudent: Student = { ...withReward, progress: calculateProgress(withReward, nextAttempts) };
      setStudents((current) => current.map((s) => (s.id === activeStudent.id ? nextStudent : s)));
      if (unlockedReward) {
        setRewards((current) => current.map((r) => (r.id === unlockedReward.id ? { ...r, unlocked: true } : r)));
      }
      window.sessionStorage.setItem(
        `edutic.result.${attempt.id}`,
        JSON.stringify({ attempt, activity, improvementLabel: improvementLabel(previous, attempt), unlockedReward }),
      );
      setCompleted(true);
      navigate(`/student/result/${attempt.id}`);
    },
    [activity, activeStudent, attempts, elapsed, navigate, rewards, setAttempts, setRewards, setStudents],
  );

  const advance = useCallback(
    (nextAnswer: string, nextHits: number, nextErrors: number, backspaceWasUsed: boolean) => {
      if (!activity || nextAnswer !== expected) return;
      if (index + 1 >= activity.content.length) { finish(nextHits, nextErrors, backspaceWasUsed); return; }
      const nextIndex = index + 1;
      setIndex(nextIndex);
      setAnswer(activity.type === "backspace-correction" ? parseCorrection(activity.content[nextIndex]).starter : "");
      setFeedback("Muy bien. Vamos con la siguiente.");
    },
    [activity, expected, finish, index],
  );

  useEffect(() => {
    if (!activity) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (completed || event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key;
      setLastKey(key);

      if (activity!.type === "letter-finder") {
        const ok = key.toLowerCase() === currentItem.toLowerCase();
        setLastWasCorrect(ok);
        if (ok) {
          const nextHits = hits + 1;
          setHits(nextHits);
          setFeedback("¡Muy bien!");
          if (index + 1 >= activity!.content.length) finish(nextHits, errors, usedBackspace);
          else setIndex(index + 1);
        } else if (key.length === 1) {
          setErrors((v) => v + 1);
          setFeedback("Casi. Mirá la letra y buscá esa tecla con calma.");
        }
        return;
      }

      if (key === "Backspace") {
        event.preventDefault();
        setLastWasCorrect(true);
        if (activity!.type === "backspace-correction") {
          const nextHits = hits + expected.length;
          setUsedBackspace(true); setAnswer(expected); setHits(nextHits);
          setFeedback("Buen uso del borrador digital.");
          advance(expected, nextHits, errors, true);
          return;
        }
        const nextAnswer = answer.slice(0, -1);
        setUsedBackspace(true); setAnswer(nextAnswer);
        setFeedback("Buen uso del borrador digital.");
        advance(nextAnswer, hits, errors, true);
        return;
      }

      if (key !== " " && key.length !== 1) return;
      event.preventDefault();
      const nextAnswer = `${answer}${key.toLowerCase()}`;
      const expectedChar = expected[nextAnswer.length - 1]?.toLowerCase();
      const isCorrectChar = key.toLowerCase() === expectedChar;
      const nextErrors = isCorrectChar ? errors : errors + 1;
      const nextHits = isCorrectChar ? hits + 1 : hits;
      setLastWasCorrect(isCorrectChar);
      setAnswer(nextAnswer); setHits(nextHits); setErrors(nextErrors);
      setFeedback(isCorrectChar ? "Correcto." : "Revisá y borrá si hace falta. Equivocarse ayuda a aprender.");
      advance(nextAnswer, nextHits, nextErrors, usedBackspace);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activity, advance, answer, completed, currentItem, errors, expected, finish, hits, index, usedBackspace]);

  function retry() {
    if (!activity) return;
    setIndex(0);
    setAnswer(activity.type === "backspace-correction" ? parseCorrection(activity.content[0]).starter : "");
    setErrors(0); setHits(0); setElapsed(0);
    setFeedback("Nuevo intento. Esta vez podés afinar la puntería.");
    setLastKey(undefined); setLastWasCorrect(undefined);
    setUsedBackspace(false); setCompleted(false);
    finishedRef.current = false;
  }

  if (!activity) {
    return (
      <main className="page-wrap">
        <p>Actividad no encontrada.</p>
        <Button onClick={() => navigate("/student/missions")}>Volver</Button>
      </main>
    );
  }

  const precision = Math.round((hits / Math.max(1, hits + errors)) * 100);
  const exitTarget = activity.worldId ? `/student/worlds/${activity.worldId}` : "/student/missions";

  return (
    <main className="gameplay-page" aria-label={activity.title}>
      <div className="gameplay-bg" aria-hidden="true" />
      <div className="gameplay-shell">
        <header className="gameplay-topbar">
          <span className="gameplay-title">{activity.title}</span>
          <div className="gameplay-mode-toggle" role="group" aria-label="Modo del teclado">
            <button
              type="button"
              className={keyboardMode === "assisted" ? "active" : ""}
              onClick={() => setModeOverride("assisted")}
            >Modo asistido</button>
            <button
              type="button"
              className={keyboardMode === "independent" ? "active" : ""}
              onClick={() => setModeOverride("independent")}
            >Modo independiente</button>
          </div>
          <Button className="exit-button" variant="secondary" icon={<X size={22} />} onClick={() => navigate(exitTarget)}>
            Salir
          </Button>
        </header>

        <section className="gameplay-body">
          <aside className="gameplay-mascot-col" aria-hidden="true">
            <EduTicMascot
              pose="natural"
              size={180}
              mood={lastWasCorrect === false ? "thinking" : "cheer"}
              message="¡Presioná las teclas en tu teclado!"
              bubbleSide="top"
              animated
            />
          </aside>

          <section className="gameplay-card glass-panel">
            <p className="gameplay-prompt">{activity.prompt}</p>
            <article className="target-orb" aria-live="polite">
              <strong className={activity.type === "letter-finder" ? "big-letter" : "big-word"}>
                {activity.type === "letter-finder" ? visualTarget.toUpperCase() : visualTarget}
              </strong>
            </article>
            {activity.type !== "letter-finder" && (
              <div className="answer-preview" aria-live="polite">
                {answer || <em>Empezá a escribir…</em>}
              </div>
            )}
            <Button className="listen-button" variant="secondary" icon={<Volume2 size={20} />} onClick={speakPrompt}>
              Escuchar consigna
            </Button>
            <VisualKeyboard
              mode={keyboardMode}
              targetKey={targetKey}
              lastPressed={lastKey}
              lastWasCorrect={lastWasCorrect}
            />
          </section>

          <aside className="gameplay-side-col">
            <section className="activity-metrics glass-panel">
              <Metric label="Precisión" value={`${precision}%`} />
              <Metric label="Tiempo" value={`${elapsed}s`} />
              <Metric label="Intentos" value={`${hits + errors}`} />
            </section>
            <section className={`feedback-card glass-panel feedback-${lastWasCorrect === false ? "warn" : "ok"}`} aria-live="polite">
              <strong>{feedback}</strong>
              <Button icon={<ArrowRight size={22} />} onClick={() => finish(hits, errors, usedBackspace)} disabled={hits === 0}>
                Continuar
              </Button>
            </section>
            <Button className="retry-button" variant="secondary" icon={<RotateCcw size={18} />} onClick={retry}>
              Volver a intentar
            </Button>
          </aside>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
