import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type {
  ITheatreResponse,
  RepertoryItem,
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
  const [logoProgress, setLogoProgress] = useState(0);

  useEffect(() => {
    const onProgress = (e: Event) => {
      const ce = e as CustomEvent<{ progress: number }>;
      setLogoProgress(ce.detail.progress);
    };
    window.addEventListener("scroll-logo:progress", onProgress);
    return () => window.removeEventListener("scroll-logo:progress", onProgress);
  }, []);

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
          {/* авдотья */}
          <section className="index-section index-section__avdotya">
            <div className="image-container">
              <video
                className="logo-img"
                src="../images/avdosya log.mp4"
                //src="https://admin.masterbrus.com/storage/setting/1/video-23a992598674d54816b05d50d00cf755.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                style={{
                  opacity: logoProgress,
                  transition: "opacity 0.08s linear",
                }}
              />
            </div>
          </section>

          {/* афиша */}
          {Object.keys(data.events).length > 0 && (
            <section className="index-section">
              <div className="home-calendar">
                <h2 className="index-section__heading">Афиша</h2>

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
                  <svg 
                    width="400px"    
                    height="10px"    
                    viewBox="0 0 400 10" 
                    fill="none" 
                    stroke="currentColor" 
                    stroke-width="1" 
                    stroke-linecap="round" 
                    stroke-linejoin="round"
                  >
                    <line x1="400" y1="5" x2="0" y2="5"></line>
                    <polyline points="12 1.5 0 5 12 8.5"></polyline>
                  </svg>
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
                    <svg 
                      width="400px"    
                      height="10px"    
                      viewBox="0 0 400 10" 
                      fill="none" 
                      stroke="currentColor" 
                      stroke-width="1" 
                      stroke-linecap="round" 
                      stroke-linejoin="round"
                    >
                      <line x1="0" y1="5" x2="400" y2="5"></line>
                      
                      <polyline points="388 1.5 400 5 388 8.5"></polyline>
                    </svg>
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

                <div className="index-section__footer">
                   <svg 
                      width="400px"    
                      height="10px"    
                      viewBox="0 0 400 10" 
                      fill="none" 
                      stroke="transparent" 
                      stroke-width="1" 
                      stroke-linecap="round" 
                      stroke-linejoin="round"
                    >
                      <line x1="0" y1="5" x2="400" y2="5"></line>
                      
                      <polyline points="388 1.5 400 5 388 8.5"></polyline>
                    </svg>
                  <Link to="/afisha">Все события</Link>
                    <svg 
                      width="400px"    
                      height="10px"    
                      viewBox="0 0 400 10" 
                      fill="none" 
                      stroke="currentColor" 
                      stroke-width="1" 
                      stroke-linecap="round" 
                      stroke-linejoin="round"
                    >
                      <line x1="0" y1="5" x2="400" y2="5"></line>
                      
                      <polyline points="388 1.5 400 5 388 8.5"></polyline>
                    </svg>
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
                          <h3><Link to={`/performances/${event.id}`}>{event.name}</Link></h3>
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

          {/* репертуар */}
          {data.repertory.length > 0 && (
            <section className="index-section">
              <h2 className="index-section__heading">Репертуар</h2>
              <div className="index-repertory">
                {data.repertory.map((p, index) => (
                  <RepertoryCard key={p.id} item={p} index={index} />
                ))}
              </div> 
              
              <div className="index-section__footer">
                <svg 
                      width="400px"    
                      height="10px"    
                      viewBox="0 0 400 10" 
                      fill="none" 
                      stroke="transparent" 
                      stroke-width="1" 
                      stroke-linecap="round" 
                      stroke-linejoin="round"
                    >
                      <line x1="0" y1="5" x2="400" y2="5"></line>
                      
                      <polyline points="388 1.5 400 5 388 8.5"></polyline>
                    </svg>
                    <Link to="/performances">Весь репертуар</Link>
                   <svg 
                      width="400px"    
                      height="10px"    
                      viewBox="0 0 400 10" 
                      fill="none" 
                      stroke="currentColor" 
                      stroke-width="1" 
                      stroke-linecap="round" 
                      stroke-linejoin="round"
                    >
                      <line x1="0" y1="5" x2="400" y2="5"></line>
                      
                      <polyline points="388 1.5 400 5 388 8.5"></polyline>
                    </svg>
              </div>
            </section>
          )}

        </>
      )}
    </div>
  );
}

/* ---------- КАРТОЧКА РЕПЕРТУАРА ---------- */
function RepertoryCard({ item, index }: { item: RepertoryItem; index: number }) {
  const isReversed = index % 2 === 1;

  return (
    <article className={`repertory-card${isReversed ? " repertory-card--reverse" : ""}`}>
      <img
        className="repertory-card__image"
        src={item.image}
        alt={item.name}
        loading="lazy"
      />
      <div className="repertory-card__body">
        <h3 className="repertory-card__title">
          <Link to={`/performances/${item.id}`}>{item.name}</Link>
        </h3>
        <p className="repertory-card__subtitle">{item.title}</p>
        <div className="repertory-card__details">
          {item.directors.length > 0 && (
            <p className="repertory-card__meta">
              <strong>Режиссёр</strong>
              {item.directors.join(", ")}
            </p>
          )}
          {item.upcoming_dates.length > 0 && (
            <p className="repertory-card__meta">
              <strong>Ближайшие даты</strong>
              {item.upcoming_dates.map(formatShortDate).join(", ")}
            </p>
          )}
        </div>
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