import { Outlet, useLocation } from "react-router-dom";
import { TopNav } from "../components/TopNav";

export function StudentShell() {
  const { pathname } = useLocation();
  const isActivity = pathname.startsWith("/student/activity");
  return (
    <div className={`student-shell ${isActivity ? "student-shell-immersive" : ""}`}>
      {!isActivity && <TopNav />}
      <Outlet />
    </div>
  );
}
