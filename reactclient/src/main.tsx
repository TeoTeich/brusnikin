import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import "./scroll-logo";

function ScrollLogoBridge() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onNavigate = (e: Event) => {
      const ce = e as CustomEvent<{ href: string }>;
      e.preventDefault();
      navigate(ce.detail.href);
    };
    window.addEventListener("scroll-logo:navigate", onNavigate);
    return () => window.removeEventListener("scroll-logo:navigate", onNavigate);
  }, [navigate]);

  useEffect(() => {
    if (!window.ScrollLogo) return;

    if (location.pathname === "/") {
      window.ScrollLogo.jumpToStart();
    } else {
      window.ScrollLogo.jumpToEnd();
    }
  }, [location.pathname]);

  return null;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollLogoBridge />
      <App />
    </BrowserRouter>
  </StrictMode>,
);
