import { useEffect, useState } from "react";
import type {
  PerformancePreview, 
  PerformancesResponse  
} from "../interfaces/performance"; 
import "./PerformancesPage.css";

export default function PerformancesPage() {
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
          "https://api.masterbrus.com/performances?category_name=tekuschie",
          { signal: controller.signal },
        );

        if (!res.ok) {
          throw new Error(`Request failed: ${res.status} ${res.statusText}`);
        }

        const data: PerformancesResponse = await res.json();
        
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
  }, []);
 if (loading) return <p className="performances__message">Загрузка…</p>;
  if (error) return <p className="performances__message performances__message--error">Ошибка: {error}</p>;
  if (performances.length === 0) return <p className="performances__message">Спектакли не найдены.</p>;

  return (
    <div className="performances">
      <h1 className="performances__heading">Репертуар</h1>
      <div className="performances__list">
      {performances.map((p) => (
        <article key={p.id} className="performance">
            <img
            className="performance__image"
            src={p.image}
            alt={p.name}
            loading="lazy"
            />
            <div className="performance__body">
            <h2 className="performance__title">{p.name}</h2>
            <p className="performance__subtitle">{p.title}</p>
            {(p.directors??[]).length > 0 && (
                <p className="performance__meta">
                <strong>Режиссёр:</strong> {p.directors??[].join(", ")}
                </p>
            )}
            {(p.upcoming_dates??[]).length > 0 && (
                <p className="performance__meta">
                <strong>Ближайшие даты:</strong>{" "}
                {p.upcoming_dates??[].map((d) => formatShortDate(d)).join(", ")}
                </p>
            )}
            </div>
        </article>
        ))}
      </div>
    </div>
  );
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}`;
}