import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import type { Performance } from "../interfaces";
import "./PerformancePage.css";

const API_BASE = "https://api.masterbrus.com/performances";

export default function PerformancePage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<Performance | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${API_BASE}/${encodeURIComponent(id!)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Request failed: ${res.status} ${res.statusText}`);
        }

        const json = await res.json();
        const performance: Performance = Array.isArray(json) ? json[0] : json;
        setData(performance);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [id]);

  if (loading) return <p className="performance-page__message">Загрузка…</p>;
  if (error)
    return (
      <p className="performance-page__message performance-page__message--error">
        Ошибка: {error}
      </p>
    );
  if (!data) return null;

  const directors = normalizeStringList(data.directors);
  const schedules = data.performance_schedules ?? [];

  return (
    <div className="performance-page">
      <Link to="/performances" className="performance-page__back">
        ← Весь репертуар
      </Link>

      <article className="performance-page__header">
        <img
          className="performance-page__image"
          src={data.image}
          alt={data.name}
        />
        <div className="performance-page__intro">
          <h1 className="performance-page__title">{data.name}</h1>
          {data.title && (
            <p className="performance-page__subtitle">{data.title}</p>
          )}
          {directors.length > 0 && (
            <p className="performance-page__meta">
              <strong>Режиссёр:</strong> {directors.join(", ")}
            </p>
          )}
          {data.duration > 0 && (
            <p className="performance-page__meta">
              <strong>Продолжительность:</strong> {data.duration} мин
            </p>
          )}
          {data.age_limit > 0 && (
            <p className="performance-page__meta">
              <strong>Возраст:</strong> {data.age_limit}+
            </p>
          )}
        </div>
      </article>

      {data.description && (
        <section className="performance-page__section">
          <div
            className="performance-page__description"
            dangerouslySetInnerHTML={{ __html: data.description }}
          />
        </section>
      )}

      {schedules.length > 0 && (
        <section className="performance-page__section">
          <h2 className="performance-page__heading">Ближайшие показы</h2>
          <ul className="performance-page__schedule">
            {schedules.map((s) => (
              <li key={s.id} className="performance-page__schedule-item">
                <span className="performance-page__schedule-date">
                  {formatScheduleDate(s.release_date)}
                </span>
                <span className="performance-page__schedule-time">{s.time}</span>
                <span className="performance-page__schedule-place">{s.place}</span>
                {s.url && (
                  <a
                    className="performance-page__buy"
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Купить билет
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function normalizeStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object" && "name" in item) {
          return String((item as { name: unknown }).name).trim();
        }
        return "";
      })
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/[,;]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function formatScheduleDate(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    weekday: "short",
  }).format(d);
}