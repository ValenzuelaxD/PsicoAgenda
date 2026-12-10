import { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const App = lazy(() => import("./App.tsx"));
const LandingPage = lazy(() => import("./components/LandingPage"));

const pathname = window.location.pathname;
const isAppRoute = pathname === "/app" || pathname.startsWith("/app/");

const RouteFallback = () => (
  <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center">
    <p className="text-sm tracking-wide text-slate-400">Cargando PsicoAgenda...</p>
  </div>
);

createRoot(document.getElementById("root")!).render(
  <Suspense fallback={<RouteFallback />}>
    {isAppRoute ? <App /> : <LandingPage />}
  </Suspense>
);
