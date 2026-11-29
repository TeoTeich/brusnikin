import { useEffect, useState } from "react"; 
import { Link } from "react-router-dom";
import type {
  PerformancePreview, 
  PerformancesResponse, 
  PerformanceCategory,   
} from "../interfaces"; 

const API_BASE = "https://api.masterbrus.com/performances";

export default function PerformancesPage() {
  const [categories, setCategories] = useState<PerformanceCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("tekuschie");
  const [performances, setPerformances] = useState<PerformancePreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(
          `${API_BASE}?category_name=${encodeURIComponent(selectedCategory)}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);

        const data: PerformancesResponse = await res.json();
        
        if (data.categories?.length) {
          setCategories(data.categories);
        }

        const normalized: PerformancePreview[] = (data.performances ?? []).map((p) => ({
            ...p,
            directors: p.directors ?? [],
            upcoming_dates: p.upcoming_dates ?? [],
        }));
        
        setPerformances(normalized ?? []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [selectedCategory]);

  return (
    <div className="performances">
      <h1 className="performances__heading">Репертуар</h1>

      {categories.length > 0 && (
        <ul className="performance__categories" aria-label="Все спектакли">
          {categories.map((category) => (
            <li key={category.id} className="performance__categories-item">
              <button
                type="button"
                className="performance__categories-button"
                aria-pressed={selectedCategory === category.id}
                onClick={() =>
                  setSelectedCategory((current) => (current === category.id ? current : category.id))
                }
              >
                {category.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {loading && <p className="performances__message">Загрузка…</p>}
      {!loading && error && (
        <p className="performances__message performances__message--error">Ошибка: {error}</p>
      )}
      {!loading && !error && performances.length === 0 && (
        <p className="performances__message">Спектакли не найдены.</p>
      )}

      {!loading && !error && performances.length > 0 && (
        <div className="performances__list">
          {performances.map((p, index) => (
            <article
              key={p.id}
              className={`performance${index % 2 === 1 ? " performance--reverse" : ""}`}
            >
              <img
                className="performance__image"
                src={p.image}
                alt={p.name}
                loading="lazy"
              />
              <div className="performance__body">
                <h2 className="performance__title">
                  <Link to={`/performances/${p.id}`}>{p.name}</Link>
                </h2>
                <p className="performance__subtitle">{p.title}</p>
                <div className="performance__details">
                  {(p.directors ?? []).length > 0 && (
                    <p className="performance__meta">
                      <strong>Режиссёр</strong>
                      {normalizeDirectors(p.directors).join(", ")}
                    </p>
                  )}
                  {(p.upcoming_dates ?? []).length > 0 && (
                    <p className="performance__meta">
                      <strong>Ближайшие даты</strong>
                      {(p.upcoming_dates ?? []).map((d) => formatShortDate(d)).join(", ")}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}`;
}

function normalizeDirectors(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((d) => String(d).trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/[,;]/)
      .map((d) => d.trim())
      .filter(Boolean);
  }
  return [];
}