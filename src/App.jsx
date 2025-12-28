import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Historical from "./pages/Historical";

function Shell() {
  const nav = useNavigate();
  const loc = useLocation();

  const activeTab = loc.pathname.startsWith("/historical")
    ? "historical"
    : "dashboard";

  const [activeIndex, setActiveIndex] = useState("NIFTY50");

  function onTabChange(tab) {
    if (tab === "historical") nav("/historical");
    else nav("/dashboard");
  }

  return (
    <Routes>
      {/* ✅ Landing page */}
      <Route path="/landing" element={<Landing />} />

      {/* ✅ Existing pages (unchanged) */}
      <Route
        path="/dashboard"
        element={
          <Dashboard
            activeTab={activeTab}
            onTabChange={onTabChange}
            activeIndex={activeIndex}
            onIndexChange={setActiveIndex}
          />
        }
      />

      <Route
        path="/historical"
        element={
          <Historical
            activeTab={activeTab}
            onTabChange={onTabChange}
            activeIndex={activeIndex}
            onIndexChange={setActiveIndex}
          />
        }
      />

      {/* ✅ Default: go to landing */}
      <Route path="*" element={<Navigate to="/landing" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
