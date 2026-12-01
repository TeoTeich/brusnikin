import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Performance, Person, TheaterData } from "../interfaces";

const festivalYears = [2021, 2022, 2023, 2024, 2025, 2026];
const performanceIds = ["avdotya", "00447", "plotnik", "grisha", "purga"];
const festivalImages: Partial<Record<number, string>> = {
  2024: "https://admin.masterbrus.com/storage/performance/76/regular_detail_image-615080f2dc186cc07cd06defdc72e906.png",
  2025: "https://admin.masterbrus.com/storage/performance/88/regular_detail_image-88a87469487aae49acc4c33dac5f0343.png",
  2026: "https://admin.masterbrus.com/storage/performance/95/regular_detail_image-b3af585852c1301baf940fda26d48e87.png"
};
const festivalHrefs: Partial<Record<number, string>> = {
  2024: "/performances/pitching",
  2025: "/performances/pitching2025",
  2026: "/performances/bigday"
};

export default function PitchingPage() {
  const [selectedYear, setSelectedYear] = useState(2025); 
  const [isSketchVisible, setIsSketchVisible] = useState(false);
  const sketchRef = useRef<HTMLElement>(null);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [performanceError, setPerformanceError] = useState<string | null>(null);
  const [performancesLoading, setPerformancesLoading] = useState(true);
  const [people, setPeople] = useState<Person[]>([]);
  const [peopleLoading, setPeopleLoading] = useState(true);
  const [peopleError, setPeopleError] = useState<string | null>(null);

  useEffect(() => {
    const section = sketchRef.current;
    if (!section || isSketchVisible) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setIsSketchVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.25 });

    observer.observe(section);
    return () => observer.disconnect();
  }, [isSketchVisible, performancesLoading, peopleLoading]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPerformances() {
      try {
        const requests = performanceIds.map(async (id) => {
          const response = await fetch(
            `https://api.masterbrus.com/performances/${id}`,
            { signal: controller.signal },
          );
          if (!response.ok) {
            throw new Error(`Request failed: ${response.status} ${response.statusText}`);
          }

          const performance: Performance = await response.json();
          return performance;
        });
        setPerformances(await Promise.all(requests));
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPerformanceError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        if (!controller.signal.aborted) setPerformancesLoading(false);
      }
    }

    loadPerformances();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPeople() {
      try {
        const response = await fetch(
          "https://api.masterbrus.com/performance_team_members",
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status} ${response.statusText}`);
        }

        const data: TheaterData = await response.json();
        const members = [
          data.masters_section,
          data.main_section,
          data.second_course_section,
          data.junior_course_section,
        ].flatMap((section) => section?.team_members ?? []);
        setPeople(members.slice(0, 10));
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPeopleError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        if (!controller.signal.aborted) setPeopleLoading(false);
      }
    }

    loadPeople();
    return () => controller.abort();
  }, []);

  if (performancesLoading || peopleLoading) return null;

  return (
    <main className="pitching-page">
      <section className="pitching-hero">
        <h1 className="pitching-hero__title">
          ПИТЧИНГ МАСТЕРСКОЙ
          <br />
          БРУСНИКИНА
        </h1>
        <div className="pitching-hero__line">
          <p>Эскизы будущих премьер, читки, выставки<br />и много хороших людей!</p>
          <span><Link to="/performances/bigday">Актуальный фестиваль</Link></span>
        </div>
      </section>

      <section className="pitching-picture" aria-label="О питчинге">
        <img src="./images/36a70a9ce9019168f4e24c58d26fbe3c5d087ea3.jpg" alt="" />
      </section>

      <section className="pitching-about">
        <header className="pitching-about__header">
          <h2 className="pitching-section-title">О фестивале</h2>
          <p>Место, где зритель<br />становится соавтором</p>
        </header>

        <div className="pitching-about__copy">
          <p>
           «Большой день» — ежегодный фестиваль Мастерской Брусникина, объединяющий театр, музыку, современное искусство и творческое сообщество Москвы.
            <br /> <br/> 
            Его главное событие — Питчинг: режиссёры представляют зрителям эскизы будущих спектаклей, а публика голосованием выбирает проект, который получит 1 млн. рублей на постановку. 
          </p>
        </div>

        <div className="pitching-about__lower"> 
          <p className="pitching-about__quote">
            Мы создаём <br/> пространство, где <br/> зритель перестает <br/> быть наблюдателем <br/> и становится <br/> соавтором.
          </p>
          <div className="pitching-about__diagram">
            <div className="pitching-stats">
              <div><strong>6</strong><span>Проведённых<br />фестивалей</span></div>
              <div><strong>27</strong><span>Театральных<br />эскизов</span></div>
              <div><strong>15</strong><span>Проектов, получивших<br />продолжение</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="pitching-festival">
        <h2 className="pitching-section-title">История фестиваля</h2>
        <div className="pitching-timeline" aria-label="Годы фестиваля">
          {festivalYears.map((year) => (
            <button
              type="button"
              className={selectedYear === year ? "is-active" : ""}
              aria-pressed={selectedYear === year}
              onClick={() => setSelectedYear(year)}
              key={year} 
              disabled={year != 2024 && year != 2025 && year != 2026}  
            >
              {String(year).slice(-2)}
            </button>
          ))}
        </div>
        <div className="pitching-festival__grid" aria-live="polite">
            <article className="pitching-festival-card">
              <img src={festivalImages[selectedYear]} alt="" loading="lazy" />
              <div>
                <span>{selectedYear}</span>
                <a href={festivalHrefs[selectedYear]}>Подробнее</a>
              </div>
            </article>
        </div>
      </section>

      <section
        ref={sketchRef}
        className={`pitching-sketch${isSketchVisible ? " is-visible" : ""}`}
        aria-labelledby="pitching-sketch-title"
      >
        <h2 id="pitching-sketch-title">От эскиза</h2>
        <svg
          className="pitching-sketch__route"
          viewBox="0 0 1000 300"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            className="pitching-sketch__path"
            d="M450 0 H980 V50 H20 V100 H980 V150 H20 V200 H980 V250 H20 V300 H670"
            pathLength="1"
          />
          <path className="pitching-sketch__arrowhead" d="M675 300 L645 288 V312 Z" />
        </svg>
        <span className="pitching-sketch__destination">К СЦЕНЕ</span>
      </section>

      <section className="pitching-stage"> 
        <h3>Зародились на Питчинге</h3>
        <div className="pitching-project__list" aria-live="polite">
          {performanceError && (
            <p role="alert">Не удалось загрузить эскизы: {performanceError}</p>
          )}
          {!performanceError && performances.length === 0 && (
            <p>Эскизы не найдены.</p>
          )}
          {performances.slice(0, 2).map((performance, index) => (
            <article
              className={`pitching-project__card${index === 0 ? " pitching-project__card--reverse" : ""}`}
              key={performance.id}
            >
              <div className="pitching-project__copy">
                <p className="pitching-project__code">{performance.name}</p>
                <h4>{performance.title}</h4>
                <div className="pitching-project__details">
                  <p>
                    <span>Режиссёр</span>
                    {performance.directors?.join(", ") || "Не указан"}
                  </p>
                  <p>
                    <span>Длительность</span>
                    {formatDuration(performance.duration)}
                  </p>
                </div>
              </div>
              <div className={`pitching-project__poster pitching-project__poster--${index + 1}`}>
                <img
                  src={performance.image || performance.image_thumb}
                  alt={performance.name}
                  loading="lazy"
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="pitching-people">
        <h2>Люди Питчинга</h2>
        <div className="pitching-people__track">
          {peopleError && <p role="alert">Не удалось загрузить участников: {peopleError}</p>}
          {!peopleError && people.length === 0 && <p>Участники не найдены.</p>}
          {people.map((person) => (
            <article key={person.id}>
              <img src={person.image || person.image_thumb} alt={person.full_name} loading="lazy" />
              <h3>{person.full_name}</h3>
            </article>
          ))}
        </div>
      </section>

      <section className="pitching-join">
        <div className="pitching-join__content">
          <div className="pitching-join__header">
            <h2>Станьте частью<br/>Питчинга</h2> 
            <svg 
              className="pitching-join__svg"
              width="429" 
              height="394" 
              viewBox="0 0 429 394" 
              fill="var(--ink)"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M122 1.5V0H3.00002V1.5V3H122V1.5ZM3.00002 179V180.5L415.5 180.5V179V177.5L3.00002 177.5V179ZM1.52588e-05 385V386.5H1.50002V385V383.5H1.52588e-05V385ZM1.50002 385L1.50002 386.5L412.5 386.5V385V383.5L1.50002 383.5L1.50002 385ZM1.50002 386H3.00002V385H1.50002H1.52588e-05V386H1.50002ZM1.50002 385H3.00002L3 -6.59522e-08L1.5 0L-1.66893e-06 6.59522e-08L1.52588e-05 385H1.50002ZM429 179L414 170.34V187.66L429 179ZM426 385L411 376.34V393.66L426 385Z"/>
            </svg>
          </div>

          <div className="pitching-join__links">
            <Link to="/contacts">
              <strong>УЧАСТНИКАМ</strong>
              <span>От идеи до первого показа</span>
            </Link>
            <Link to="/contacts">
              <strong>ПАРТНЁРАМ</strong>
              <span>Вместе развиваем независимый театр</span>
            </Link>
          </div>

        </div>
      </section>
    </main>
  );
}

function formatDuration(duration: number): string {
  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;
  return `${String(hours).padStart(2, "0")} час ${String(minutes).padStart(2, "0")} минут`;
}