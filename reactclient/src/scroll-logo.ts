// src/scroll-logo.ts
// Оверлей: два SVG стартуют друг под другом по центру (крупно).
// Пока страница заблокирована, wheel/touch/клавиши двигают «виртуальный»
// прогресс; когда он доходит до 1, SVG в углах, скролл страницы разблокируется.
// Клик ведёт на главную. Стили изолированы Shadow DOM.

declare global {
  interface Window {
    __scrollLogoInited?: boolean;
    ScrollLogo?: {
      setHome: (url: string) => void;
      setLocked: (value: boolean) => void;
      jumpToEnd: () => void;
      jumpToStart: () => void;
      refresh: () => void;
      destroy: () => void;
    };
  }
}

export {};

(function initScrollLogo(): void {
  "use strict";

  if (window.__scrollLogoInited) return;
  window.__scrollLogoInited = true;

  // ====== Настройки ======
  let HOME_URL = "/";
  const DIST = 400;                 // «виртуальная» дистанция прогресса (px)
  const MAX_Z = 2147483647;
  const LOGO_COLOR = "#e0cfac";

  const LOGO_WIDTH_CSS = "min(60vw, 361px)";
  const EDGE_GAP = 24;
  const CENTER_GAP = 12;
  const START_SCALE = 2.00;
  const END_SCALE   = 0.65;

  const SCROLL_KEYS = new Set([
    "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ",
  ]);
  // ======================

  const PATH_A =
    "M0.993,25.008 L11.586,25.008 L11.586,11.768 L18.816,24.988 L24.1,24.988 L31.362,11.768 L31.362,24.988 L42,24.988 L42,1.007 L28.29,1.007 L21.76,12.933 L15.392,1.007 L0.992,1.007 L0.992,25.007 L0.993,25.008 Z M69.437,24.988 L81.4,24.988 L69.216,1.007 L54.3,1.007 L42.847,24.99 L53.76,24.99 L55.233,21.722 L67.933,21.722 L69.437,24.988 Z M58.177,15.1 L61.5,7.7 L64.89,15.1 L58.178,15.1 L58.177,15.1 Z M313.439,24.992 L325.399,24.992 L313.214,1.006 L298.3,1.006 L286.848,24.99 L297.76,24.99 L299.232,21.722 L311.932,21.722 L313.439,24.992 Z M302.173,15.1 L305.499,7.7 L308.899,15.1 L302.177,15.1 L302.173,15.1 Z M348,18.166 L348,24.989 L358.985,24.989 L358.985,1.005 L336.557,1.005 C328.047,1.005 325.257,4.883 325.257,9.149 L325.257,9.829 C325.257,13.544 327.722,16.389 333.067,17.422 L324.43,24.988 L337.353,24.988 L344.745,18.164 L348,18.164 L348,18.166 Z M348,11.966 L339.18,11.966 C337.194,11.966 336.396,10.996 336.396,9.801 L336.396,9.764 C336.396,8.599 337.163,7.598 339.146,7.598 L348,7.598 L348,11.962 L348,11.966 Z M273.388,24.99 L287.468,24.99 L273.226,11.864 L287.24,1.006 L274,1.006 L263,9.958 L263,1.006 L252.014,1.006 L252.014,24.99 L263,24.99 L263,14.9 L273.388,24.99 Z M200.955,18.008 C209.882,18.008 212.475,14.224 212.475,9.798 L212.475,9.085 C212.475,4.627 209.947,1.007 200.955,1.007 L179.005,1.007 L179.005,25 L189.993,25 L189.993,18 L200.955,18 L200.955,18.008 Z M189.993,7.6 L198.813,7.6 C200.666,7.6 201.34,8.378 201.34,9.443 L201.34,9.5 C201.34,10.535 200.666,11.343 198.812,11.343 L189.992,11.343 L189.992,7.6 L189.993,7.6 Z M149,1.006 L149,25 L176.994,25 L176.994,18.682 L160.01,18.682 L160.01,16 L176,16 L176,10 L160.01,10 L160.01,7.31 L176.99,7.31 L176.99,1.01 L149,1.01 L149,1.006 Z M115.994,8.516 L125.994,8.516 L125.994,24.99 L137,24.99 L137,8.516 L147,8.516 L147,1.006 L115.994,1.006 L115.994,8.516 Z M115.116,15.671 L115.116,14.993 L104.076,14.993 C103.976,15.543 103.403,18.329 97.163,18.329 C91.34,18.329 90.063,15.356 90.063,13.061 L90.063,12.674 C90.063,10.314 91.213,7.664 97.133,7.664 C103.245,7.664 103.917,10.41 104.079,10.994 L115.117,10.994 L115.117,10.541 C115.082,7.211 113.067,0.491 97.867,0.491 L96.683,0.491 C80.971,0.491 78.923,7.631 78.923,12.479 L78.923,13.449 C78.923,18.232 81.133,25.567 96.683,25.567 L97.867,25.567 C113.033,25.567 115.115,18.969 115.115,15.672 L115.116,15.671 Z M250.116,15.671 L250.116,14.993 L239.076,14.993 C238.976,15.543 238.403,18.329 232.164,18.329 C226.341,18.329 225.064,15.356 225.064,13.061 L225.064,12.674 C225.064,10.314 226.217,7.664 232.136,7.664 C238.248,7.664 238.92,10.41 239.08,10.994 L250.12,10.994 L250.12,10.541 C250.08,7.21 248.065,0.49 232.866,0.49 L231.682,0.49 C215.972,0.49 213.922,7.63 213.922,12.478 L213.922,13.448 C213.922,18.231 216.132,25.566 231.682,25.566 L232.866,25.566 C248.036,25.566 250.114,18.968 250.114,15.671 L250.116,15.671 Z";

  const PATH_B =
    "M32.01,22.244 L11.993,22.244 L11.993,24.376 L22.8,24.376 C32.175,24.376 34.64,27.64 34.64,31.842 L34.64,32.069 C34.64,36.431 32.14,39.989 22.8,39.989 L1.007,39.989 L1.007,16.007 L32.007,16.007 L32.007,22.245 L32.01,22.244 Z M11.993,33.588 L20.813,33.588 C22.923,33.588 23.501,32.716 23.501,31.875 L23.501,31.809 C23.501,30.969 22.924,30.129 20.813,30.129 L11.993,30.129 L11.993,33.586 L11.993,33.588 Z M69.515,24.088 L69.515,24.8 C69.515,29.227 66.925,33.074 57.995,33.074 L47,33.074 L47,39.992 L36,39.992 L36,16.007 L58,16.007 C66.99,16.007 69.517,19.627 69.517,24.087 L69.515,24.088 Z M55.856,22.6 L47,22.6 L47,26.35 L55.853,26.35 C57.708,26.35 58.378,25.54 58.378,24.506 L58.378,24.441 C58.38,23.375 57.71,22.601 55.855,22.601 L55.856,22.6 Z M79.886,32.393 L79.886,32.359 C79.8676701,32.0318462 79.7308063,31.7225694 79.501,31.489 L67.313,16.006 L79.823,16.006 L86.479,25.216 L92.367,16.006 L103.467,16.006 L90.03,34.685 C86.99,38.92 85.677,39.967 79.695,39.967 L75.018,39.967 L75.018,33.007 L79.018,33.007 C79.2162307,33.0551759 79.4256109,33.0151232 79.5920655,32.8971859 C79.75852,32.7792486 79.8657275,32.594991 79.886,32.392 L79.886,32.393 Z M117.686,15.493 L118.87,15.493 C134.07,15.493 136.086,22.213 136.12,25.541 L136.12,25.995 L125.077,25.995 C124.915,25.413 124.243,22.665 118.132,22.665 C112.212,22.665 111.062,25.318 111.062,27.675 L111.062,28.062 C111.062,30.362 112.339,33.332 118.162,33.332 C124.4,33.332 124.976,30.545 125.074,29.996 L136.114,29.996 L136.114,30.676 C136.114,33.976 134.032,40.568 118.864,40.568 L117.68,40.568 C102.13,40.568 99.92,33.234 99.92,28.451 L99.92,27.479 C99.924,22.632 101.975,15.492 117.683,15.492 L117.686,15.493 Z M149.014,24.216 L160.988,24.216 L160.988,16.006 L171.988,16.006 L171.988,39.99 L160.988,39.99 L160.988,31.228 L149.01,31.228 L149.01,39.988 L138.01,39.988 L138.01,16.01 L149.01,16.01 L149.01,24.217 L149.014,24.216 Z M185,30.292 L198.683,16.007 L210,16.007 L210,39.99 L199,39.99 L199,25.8 L184.983,39.99 L174.013,39.99 L174.013,16.006 L185,16.006 L185,30.291 L185,30.292 Z M223,24.959 L234,16.006 L247.247,16.006 L233.227,26.866 L247.467,39.989 L233.387,39.989 L223,29.9 L223,39.99 L212.013,39.99 L212.013,16.006 L223,16.006 L223,24.958 L223,24.959 Z M260,30.291 L273.684,16.006 L285,16.006 L285,39.99 L274,39.99 L274,25.8 L259.983,39.99 L249.01,39.99 L249.01,16.006 L260,16.006 L260,30.291 Z M298.012,24.214 L309.987,24.214 L309.987,16.006 L320.987,16.006 L320.987,39.99 L309.987,39.99 L309.987,31.228 L298.01,31.228 L298.01,39.988 L287.01,39.988 L287.01,16.01 L298.01,16.01 L298.01,24.217 L298.012,24.214 Z M348.212,16.006 L360.405,39.989 L348.438,39.989 L346.938,36.724 L334.238,36.724 L332.766,39.989 L321.85,39.989 L333.305,16.006 L348.213,16.006 L348.212,16.006 Z M343.894,30.1 L340.504,22.7 L337.176,30.1 L343.894,30.1 Z";

  const clamp = (v: number, min: number, max: number): number =>
    Math.min(max, Math.max(min, v));
  const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

  // Хост + shadow root
  const host = document.createElement("div");
  host.id = "scroll-logo-host";
  host.style.cssText =
    `all: initial; position: fixed; inset: 0; z-index: ${MAX_Z}; pointer-events: none;`;
  (document.body || document.documentElement).appendChild(host);

  const root = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; }
    .wrap {
      position: fixed;
      inset: 0;
      pointer-events: none;
      color: var(--ink, ${LOGO_COLOR});
      font-size: 0;
    }
    .logo {
      position: absolute;
      top: 0;
      left: 0;
      width: ${LOGO_WIDTH_CSS};
      height: auto;
      cursor: pointer;
      pointer-events: auto;
      transform-origin: center center;
      will-change: transform, left, top;
      transition: none;
      display: block;
    }
    .logo path, .logo polygon { fill: currentColor; }
  `;
  root.appendChild(style);

  const wrap = document.createElement("div");
  wrap.className = "wrap";
  root.appendChild(wrap);

  const SVG_NS = "http://www.w3.org/2000/svg";

  interface LogoSvg {
    svg: SVGSVGElement;
    apply: (p: number) => void;
    remeasure: () => void;
  }

  let viewportW = document.documentElement.clientWidth;
  let viewportH = document.documentElement.clientHeight;

  function updateViewport(): void {
    viewportW = document.documentElement.clientWidth;
    viewportH = document.documentElement.clientHeight;
  }

  function parseViewBox(viewBox: string): { vbW: number; vbH: number } {
    const parts = viewBox.split(/\s+/).map(Number);
    return { vbW: parts[2], vbH: parts[3] };
  }

  function makeLogo(
    viewBox: string,
    pathD: string,
    extraPolygon: { points: string } | null,
    corner: "top-left" | "bottom-right",
  ): LogoSvg {
    const svg = document.createElementNS(SVG_NS, "svg") as SVGSVGElement;
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("xmlns", SVG_NS);
    svg.classList.add("logo");
    svg.setAttribute("role", "link");
    svg.setAttribute("tabindex", "0");
    svg.setAttribute("aria-label", "На главную");

    const g = document.createElementNS(SVG_NS, "g") as SVGGElement;
    g.setAttribute("fill-rule", "evenodd");

    const path = document.createElementNS(SVG_NS, "path") as SVGPathElement;
    path.setAttribute("d", pathD);
    path.setAttribute("fill-rule", "nonzero");
    g.appendChild(path);

    if (extraPolygon) {
      const poly = document.createElementNS(SVG_NS, "polygon") as SVGPolygonElement;
      poly.setAttribute("points", extraPolygon.points);
      g.appendChild(poly);
    }

    svg.appendChild(g);
    wrap.appendChild(svg);

    const { vbW, vbH } = parseViewBox(viewBox);
    let cachedW = 0;
    let cachedH = 0;

    function measure(): void {
      const prevTransform = svg.style.transform;
      svg.style.transform = "none";
      const rect = svg.getBoundingClientRect();
      cachedW = rect.width;
      cachedH = cachedW * (vbH / vbW);
      svg.style.transform = prevTransform;
    }

    measure();

    return {
      svg,
      remeasure: measure,
      apply: (p: number) => {
        if (cachedW === 0 || cachedH === 0) measure();

        const vw = viewportW;
        const vh = viewportH;

        const scale = START_SCALE - p * (START_SCALE - END_SCALE);
        const visW = cachedW * scale;
        const visH = cachedH * scale;

        let endCx: number;
        let endCy: number;
        if (corner === "top-left") {
          endCx = EDGE_GAP + visW / 2;
          endCy = EDGE_GAP + visH / 2;
        } else {
          endCx = vw - EDGE_GAP - visW / 2;
          endCy = vh - EDGE_GAP - visH / 2;
        }

        const startCx = vw / 2;
        const startCy =
          corner === "top-left"
            ? vh / 2 - visH / 2 - CENTER_GAP / 2
            : vh / 2 + visH / 2 + CENTER_GAP / 2;

        const cx = lerp(startCx, endCx, p);
        const cy = lerp(startCy, endCy, p);

        svg.style.left = `${cx}px`;
        svg.style.top = `${cy}px`;
        svg.style.transform = `translate(-50%, -50%) scale(${scale})`;
      },
    };
  }

  const logoSvgTopLeft = makeLogo(
    "0 0 360 41",
    PATH_A,
    { points: "0 33 360 33 360 41 0 41" },
    "top-left",
  );

  const logoSvgBottomRight = makeLogo(
    "0 0 361 41",
    PATH_B,
    { points: "0 0 360 0 360 8 0 8" },
    "bottom-right",
  );

  // Навигация
  function goHome(e: Event): void {
    e.preventDefault();
    const evt = new CustomEvent("scroll-logo:navigate", {
      detail: { href: HOME_URL },
      cancelable: true,
    });
    const notHandled = window.dispatchEvent(evt);
    if (notHandled) {
      window.location.href = HOME_URL;
    }
  }

  [logoSvgTopLeft.svg, logoSvgBottomRight.svg].forEach((el) => {
    el.addEventListener("click", goHome);
    el.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") goHome(e);
    });
  });

  // ----- Прогресс + блокировка -----
  let progress = 0;
  let locked = true;
  let raf: number | null = null;

  function setLock(value: boolean): void {
    locked = value;
    document.documentElement.style.overflow = value ? "hidden" : "";
    document.body.style.overflow = value ? "hidden" : "";
  }

  function apply(): void {
    logoSvgTopLeft.apply(progress);
    logoSvgBottomRight.apply(progress);

    // Сообщаем наружу текущий прогресс (0..1)
    window.dispatchEvent(
      new CustomEvent("scroll-logo:progress", { detail: { progress } }),
  );
}

  function scheduleApply(): void {
    if (raf !== null) return;
    raf = window.requestAnimationFrame(() => {
      updateViewport();
      apply();
      raf = null;
    });
  }

  function advance(delta: number): void {
    if (!locked) return;
    progress = clamp(progress + delta / DIST, 0, 1);
    scheduleApply();
    if (progress >= 1) setLock(false);
  }

  // Колесо
  window.addEventListener("wheel", (e) => {
    if (!locked) return;
    e.preventDefault();
    advance(e.deltaY);
  }, { passive: false });

  // Тач
  let touchStartY = 0;
  window.addEventListener("touchstart", (e) => {
    if (!locked) return;
    touchStartY = e.touches[0]?.clientY ?? 0;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (!locked) return;
    e.preventDefault();
    const y = e.touches[0]?.clientY ?? touchStartY;
    advance(touchStartY - y);
    touchStartY = y;
  }, { passive: false });

  // Клавиатура
  window.addEventListener("keydown", (e) => {
    if (!locked) return;
    if (!SCROLL_KEYS.has(e.key)) return;
    e.preventDefault();
    const step = e.key === " " || e.key === "PageDown" ? 120 : 40;
    const dir = e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 1;
    advance(dir * step);
  });

  // Ресайз
  window.addEventListener("resize", () => {
    window.requestAnimationFrame(() => {
      updateViewport();
      logoSvgTopLeft.remeasure();
      logoSvgBottomRight.remeasure();
      scheduleApply();
    });
  }, { passive: true });

  // Инициализация
  updateViewport();
  setLock(true);
  apply();

  // Публичный API
  window.ScrollLogo = {
  setHome(url: string): void {
    HOME_URL = url;
  },
  setLocked(value: boolean): void {
    setLock(value);
  },
  jumpToEnd(): void {
    progress = 1;
    setLock(false);
    scheduleApply();
  },
  jumpToStart(): void {
    progress = 0;
    setLock(true);
    scheduleApply();
  },
  refresh: scheduleApply,
  destroy(): void {
    setLock(false);
    if (raf !== null) window.cancelAnimationFrame(raf);
    host.remove();
    window.__scrollLogoInited = false;
    delete window.ScrollLogo;
  },
};
})();