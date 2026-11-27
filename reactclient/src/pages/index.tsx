import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type {
  ITheatreResponse,
  RepertoryItem,
  Article,
  PosterItem,
  EventPreview,
} from "../interfaces";

const API_BASE = "https://api.masterbrus.com/main";
const WEEKDAYS = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

export default function IndexPage() {
  const [data, setData] = useState<ITheatreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const eventDialogRef = useRef<HTMLDialogElement>(null);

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

        const eventDates = Object.keys(normalized.events).sort();
        const currentMonth = formatMonthKey(new Date());
        const firstRelevantDate =
          eventDates.find((date) => date.slice(0, 7) >= currentMonth) ??
          eventDates[0];
        if (firstRelevantDate) {
          const [year, month] = firstRelevantDate.split("-").map(Number);
          setCalendarMonth(new Date(year, month - 1, 1));
        }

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

  useEffect(() => {
    const dialog = eventDialogRef.current;
    if (!selectedDay || !dialog) return;

    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [selectedDay]);

  const calendarDays = createCalendarDays(calendarMonth, data?.events ?? {});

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
                autoPlay
                muted
                loop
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

          {/* 3. АФИША */}
          {Object.keys(data.events).length > 0 && (
            <section className="index-section index-section--calendar">
              <div className="home-calendar">
                <h2 className="home-calendar__title">Афиша</h2>

                <div className="home-calendar__month-nav">
                  <button
                    className="home-calendar__month-button"
                    type="button"
                    aria-label="Предыдущий месяц"
                    onClick={() =>
                      setCalendarMonth(
                        (month) =>
                          new Date(month.getFullYear(), month.getMonth() - 1, 1),
                      )
                    }
                  >
                    ←
                  </button>
                  <h3 className="home-calendar__month" aria-live="polite">
                    {formatMonth(calendarMonth)}
                  </h3>
                  <button
                    className="home-calendar__month-button"
                    type="button"
                    aria-label="Следующий месяц"
                    onClick={() =>
                      setCalendarMonth(
                        (month) =>
                          new Date(month.getFullYear(), month.getMonth() + 1, 1),
                      )
                    }
                  >
                    →
                  </button>
                </div>

                <div className="home-calendar__weekdays" aria-hidden="true">
                  {WEEKDAYS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>

                <div
                  className="home-calendar__days"
                  role="group"
                  aria-label="Дни месяца"
                >
                  {calendarDays.map((day, index) =>
                    day ? (
                      <button
                        key={day.date}
                        className={`home-calendar__day${day.events.length ? " home-calendar__day--has-events" : ""}`}
                        type="button"
                        disabled={!day.events.length}
                        aria-label={`${formatCalendarDate(day.date)}${day.events.length ? `, событий: ${day.events.length}` : ""}`}
                        onClick={() => setSelectedDay(day)}
                      >
                        {day.day}
                      </button>
                    ) : (
                      <span
                        key={`empty-${index}`}
                        className="home-calendar__day home-calendar__day--empty"
                        aria-hidden="true"
                      />
                    ),
                  )}
                </div>

                <div className="home-calendar__footer">
                  <Link to="/afisha">Все события →</Link>
                  <span className="home-calendar__wordmark" aria-hidden="true">
                    Брусникина
                  </span>
                </div>
              </div>

              {selectedDay && (
                <dialog
                  ref={eventDialogRef}
                  className="home-event-dialog"
                  aria-labelledby="home-event-dialog-title"
                  onCancel={(event) => {
                    event.preventDefault();
                    setSelectedDay(null);
                  }}
                  onClick={(event) => {
                    if (event.target === event.currentTarget) {
                      setSelectedDay(null);
                    }
                  }}
                >
                  <div className="home-event-dialog__header">
                    <h2 id="home-event-dialog-title">
                      {formatCalendarDate(selectedDay.date)}
                    </h2>
                    <button
                      className="home-event-dialog__close"
                      type="button"
                      aria-label="Закрыть"
                      onClick={() => setSelectedDay(null)}
                    >
                      ×
                    </button>
                  </div>
                  <div className="home-event-dialog__events">
                    {selectedDay.events.map((event) => (
                      <article
                        key={`${event.id}-${event.time}`}
                        className="home-event-preview"
                      >
                        <img
                          className="home-event-preview__image"
                          src={event.image || event.image_thumb}
                          alt={event.name}
                        />
                        <div className="home-event-preview__body">
                          <h3>{event.name}</h3>
                          <p>
                            {[event.time, event.place].filter(Boolean).join(" · ")}
                          </p>
                          {event.url && (
                            <a
                              href={event.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Купить билет
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </dialog>
              )}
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
              <h2 className="index-section__heading">Плакаты</h2>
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

interface CalendarDay {
  date: string;
  day: number;
  events: EventPreview[];
}

function formatMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function createCalendarDays(
  month: Date,
  events: ITheatreResponse["events"],
): (CalendarDay | null)[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstWeekday = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) => {
    const day = index - firstWeekday + 1;
    if (day < 1 || day > daysInMonth) return null;

    const date = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return { date, day, events: events[date] ?? [] };
  });
}

function formatMonth(date: Date): string {
  return new Intl.DateTimeFormat("ru-RU", {
    month: "long",
    year: "numeric",
  })
    .format(date)
    .toLocaleUpperCase("ru-RU");
}

function formatCalendarDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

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