import { useMemo, useState } from "react";
import { TopBar } from "./components/TopBar";
import {
  activities as seedActivities,
  attempts as seedAttempts,
  rewards as seedRewards,
  students as seedStudents,
  templates as seedTemplates,
} from "./data/mockData";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { ActivityScreen } from "./screens/ActivityScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { ProgressRoute } from "./screens/ProgressRoute";
import { ResultScreen } from "./screens/ResultScreen";
import { RewardsScreen } from "./screens/RewardsScreen";
import { StudentDashboard } from "./screens/StudentDashboard";
import { TeacherDashboard } from "./screens/TeacherDashboard";
import { TeacherStudentDetail } from "./screens/TeacherStudentDetail";
import { TemplateEditor } from "./screens/TemplateEditor";
import type { ActivityResult, Attempt, Reward, Student } from "./types";
import { bestAttempt, calculateProgress, getRewardUnlock, improvementLabel } from "./utils/progress";

type Screen =
  | "home"
  | "student"
  | "route"
  | "activity"
  | "result"
  | "rewards"
  | "teacher"
  | "teacher-student"
  | "templates";

function mergeRewardIntoStudent(student: Student, reward?: Reward): Student {
  if (!reward) return student;
  if (reward.type === "badge") {
    return {
      ...student,
      unlockedBadges: Array.from(new Set([...student.unlockedBadges, reward.id])),
    };
  }
  if (reward.type === "tool") {
    return {
      ...student,
      unlockedTools: Array.from(new Set([...student.unlockedTools, reward.id])),
    };
  }
  return student;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [students, setStudents] = useLocalStorage("edutic-students", seedStudents);
  const [attempts, setAttempts] = useLocalStorage("edutic-attempts", seedAttempts);
  const [rewards, setRewards] = useLocalStorage("edutic-rewards", seedRewards);
  const [templates, setTemplates] = useLocalStorage("edutic-templates", seedTemplates);
  const [activeActivityId, setActiveActivityId] = useState(seedActivities[0].id);
  const [selectedStudentId, setSelectedStudentId] = useState(seedStudents[0].id);
  const [latestResult, setLatestResult] = useState<ActivityResult>();
  const [muted, setMuted] = useState(false);

  const activeStudent = students.find((student) => student.id === seedStudents[0].id) ?? students[0];
  const activeActivity = seedActivities.find((activity) => activity.id === activeActivityId) ?? seedActivities[0];
  const selectedStudent = students.find((student) => student.id === selectedStudentId) ?? activeStudent;

  const lastReward = useMemo(() => {
    const ids = [...activeStudent.unlockedBadges, ...activeStudent.unlockedTools];
    return rewards.find((reward) => ids.includes(reward.id));
  }, [activeStudent, rewards]);

  function openActivity(activityId: string) {
    setActiveActivityId(activityId);
    setScreen("activity");
  }

  function handleActivityComplete(attempt: Attempt) {
    const previous = bestAttempt(attempts, attempt.activityId, attempt.studentId);
    const unlockedReward = getRewardUnlock(activeStudent, attempt, rewards);
    const nextAttempts = [attempt, ...attempts];
    const completedActivities = Array.from(new Set([...activeStudent.completedActivities, attempt.activityId]));
    const nextLevel = Math.min(6, Math.max(activeStudent.currentLevel, activeActivity.level + 1));
    const withPoints: Student = {
      ...activeStudent,
      points: activeStudent.points + attempt.pointsEarned,
      currentLevel: nextLevel,
      completedActivities,
      lastLogin: new Date().toISOString().slice(0, 10),
    };
    const withReward = mergeRewardIntoStudent(withPoints, unlockedReward);
    const withProgress = {
      ...withReward,
      progress: calculateProgress(withReward, nextAttempts),
    };

    setAttempts(nextAttempts);
    setStudents((current) => current.map((student) => (student.id === activeStudent.id ? withProgress : student)));
    if (unlockedReward) {
      setRewards((current) =>
        current.map((reward) => (reward.id === unlockedReward.id ? { ...reward, unlocked: true } : reward)),
      );
    }
    setLatestResult({
      activity: activeActivity,
      attempt,
      improvementLabel: improvementLabel(previous, attempt),
      unlockedReward,
    });
    setScreen("result");
  }

  function renderScreen() {
    switch (screen) {
      case "home":
        return <HomeScreen onStudent={() => setScreen("student")} onTeacher={() => setScreen("teacher")} />;
      case "student":
        return (
          <StudentDashboard
            student={activeStudent}
            lastReward={lastReward}
            onContinue={() => setScreen("route")}
            onFreePractice={() => openActivity(seedActivities[0].id)}
            onRewards={() => setScreen("rewards")}
          />
        );
      case "route":
        return (
          <ProgressRoute
            student={activeStudent}
            attempts={attempts}
            activities={seedActivities}
            onStart={openActivity}
            onBack={() => setScreen("student")}
          />
        );
      case "activity":
        return (
          <ActivityScreen
            activity={activeActivity}
            studentId={activeStudent.id}
            muted={muted}
            onComplete={handleActivityComplete}
            onExit={() => setScreen("route")}
          />
        );
      case "result":
        return latestResult ? (
          <ResultScreen
            result={latestResult}
            onRetry={() => openActivity(latestResult.activity.id)}
            onContinue={() => setScreen("route")}
            onRewards={() => setScreen("rewards")}
          />
        ) : (
          <StudentDashboard
            student={activeStudent}
            lastReward={lastReward}
            onContinue={() => setScreen("route")}
            onFreePractice={() => openActivity(seedActivities[0].id)}
            onRewards={() => setScreen("rewards")}
          />
        );
      case "rewards":
        return <RewardsScreen student={activeStudent} rewards={rewards} onBack={() => setScreen("student")} />;
      case "teacher":
        return (
          <TeacherDashboard
            students={students}
            attempts={attempts}
            onStudent={(studentId) => {
              setSelectedStudentId(studentId);
              setScreen("teacher-student");
            }}
            onTemplates={() => setScreen("templates")}
          />
        );
      case "teacher-student":
        return <TeacherStudentDetail student={selectedStudent} attempts={attempts} onBack={() => setScreen("teacher")} />;
      case "templates":
        return (
          <TemplateEditor
            templates={templates}
            onSave={setTemplates}
            onBack={() => setScreen("teacher")}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div className="app">
      {screen !== "home" && (
        <TopBar
          muted={muted}
          onToggleMuted={() => setMuted((value) => !value)}
          onHome={() => setScreen("home")}
        />
      )}
      {renderScreen()}
    </div>
  );
}
