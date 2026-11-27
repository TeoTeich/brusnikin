import { useEffect, useState } from "react";
import type {
  ITheatreResponse,
  RepertoryItem,
  Article,
  PosterItem,
  Event,
} from "../interfaces";
import "./index.css";

const API_BASE = "https://api.masterbrus.com/main";

export default function IndexPage() {
  const [data, setData] = useState<ITheatreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(API_BASE, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Request failed: ${res.status} ${res.statusText}`);
        }

        const json: ITheatreResponse = await res.json();

        const normalized: ITheatreResponse = {
          video: json.video ?? null,
          image: json.image ?? null,
          repertory: json.repertory ?? [],
          articles: json.articles ?? [],
          poster: json.poster ?? [],
          events: json.events ?? {},
        };

        setData(normalized);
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

  return (
    <div className="index-page">
      {loading && <p className="index-page__message">Загрузка…</p>}

      {!loading && error && (
        <p className="index-page__message index-page__message--error">
          Ошибка: {error}
        </p>
      )}

      {!loading && !error && data && (
        <>
          {/* 1. ВИДЕО-БЛОК */}
          {data.video && (
            <section className="index-section index-section--video">
              <video
                className="index-video"
                src={data.video}
                controls
                playsInline
              />
            </section>
          )}

          {/* 2. РЕПЕРТУАР */}
          {data.repertory.length > 0 && (
            <section className="index-section">
              <h2 className="index-section__heading">Репертуар</h2>
              <div className="index-repertory">
                {data.repertory.map((p) => (
                  <RepertoryCard key={p.id} item={p} />
                ))}
              </div>
            </section>
          )}

          {/* 3. СОБЫТИЯ (ближайшие показы по дням) */}
          {Object.keys(data.events).length > 0 && (
            <section className="index-section">
              <h2 className="index-section__heading">События</h2>
              <div className="index-events">
                {Object.entries(data.events).map(([date, items]) => (
                  <div key={date} className="index-events__day">
                    <h3 className="index-events__date">
                      {formatFullDate(date)}
                    </h3>
                    <ul className="index-events__list">
                      {items.map((ev) => (
                        <EventItem key={ev.id} item={ev} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. СТАТЬИ */}
          {data.articles.length > 0 && (
            <section className="index-section">
              <h2 className="index-section__heading">Статьи</h2>
              <div className="index-articles">
                {data.articles.map((a) => (
                  <ArticleCard key={a.id} item={a} />
                ))}
              </div>
            </section>
          )}

          {/* 5. АФИША / ПОСТЕР */}
          {data.poster.length > 0 && (
            <section className="index-section">
              <h2 className="index-section__heading">Афиша</h2>
              <div className="index-poster">
                {data.poster.map((item, idx) => (
                  <PosterCard key={`${item.id}-${idx}`} item={item} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

/* ---------- КАРТОЧКА РЕПЕРТУАРА ---------- */

function RepertoryCard({ item }: { item: RepertoryItem }) {
  return (
    <article className="repertory-card">
      <img
        className="repertory-card__image"
        src={item.image}
        alt={item.name}
        loading="lazy"
      />
      <div className="repertory-card__body">
        <h3 className="repertory-card__title">{item.name}</h3>
        <p className="repertory-card__subtitle">{item.title}</p>
        {item.directors.length > 0 && (
          <p className="repertory-card__meta">
            <strong>Режиссёр:</strong> {item.directors.join(", ")}
          </p>
        )}
        {item.upcoming_dates.length > 0 && (
          <p className="repertory-card__meta">
            <strong>Ближайшие даты:</strong>{" "}
            {item.upcoming_dates.map(formatShortDate).join(", ")}
          </p>
        )}
      </div>
    </article>
  );
}

/* ---------- СТРОКА СОБЫТИЯ ---------- */

function EventItem({ item }: { item: Event }) {
  return (
    <li className="event-item">
      <img
        className="event-item__image"
        src={item.image_thumb}
        alt={item.name}
        loading="lazy"
      />
      <div className="event-item__body">
        <p className="event-item__title">{item.name}</p>
        <p className="event-item__place">{item.place}</p>
      </div>
      <div className="event-item__aside">
        <p className="event-item__time">{item.time}</p>
        <a
          className="event-item__link"
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Купить билет
        </a>
      </div>
    </li>
  );
}

/* ---------- КАРТОЧКА СТАТЬИ ---------- */

function ArticleCard({ item }: { item: Article }) {
  return (
    <article className="article-card">
      <img
        className="article-card__image"
        src={item.image}
        alt={item.title}
        loading="lazy"
      />
      <div className="article-card__body">
        <h3 className="article-card__title">{item.title}</h3>
        {item.tags.length > 0 && (
          <p className="article-card__tags">
            {item.tags.map((t) => t.title).join(" · ")}
          </p>
        )}
        <p className="article-card__date">
          {formatFullDate(item.published_at)}
        </p>
      </div>
    </article>
  );
}

/* ---------- КАРТОЧКА ПОСТЕРА ---------- */

function PosterCard({ item }: { item: PosterItem }) {
  return (
    <article className="poster-card">
      <img
        className="poster-card__image"
        src={item.image}
        alt={item.name}
        loading="lazy"
      />
      <div className="poster-card__body">
        <h3 className="poster-card__title">{item.name}</h3>
        <p className="poster-card__place">{item.place}</p>
        <p className="poster-card__date">
          {formatFullDate(item.release_date)}
        </p>
        <a
          className="poster-card__link"
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Купить билет
        </a>
      </div>
    </article>
  );
}

/* ---------- УТИЛИТЫ ДАТ ---------- */

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}`;
}

function formatFullDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}