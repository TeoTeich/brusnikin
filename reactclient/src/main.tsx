import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useNavigate } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import "./scroll-logo";

function ScrollLogoBridge() {
  const navigate = useNavigate();

  useEffect(() => {
    const onNavigate = (e: Event) => {
      const ce = e as CustomEvent<{ href: string }>;
      e.preventDefault(); // сообщаем, что мы обработали
      navigate(ce.detail.href);
    };
    window.addEventListener("scroll-logo:navigate", onNavigate);
    return () => window.removeEventListener("scroll-logo:navigate", onNavigate);
  }, [navigate]);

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
