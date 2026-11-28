import { useEffect, useMemo, useRef, useState } from "react";
import type { Event, EventsResponse } from "../interfaces";
import "./AfishaSelect.css";

const API_BASE = "https://api.masterbrus.com/schedule_performances";

const MONTHS_GENITIVE = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];
const MONTHS_NOMINATIVE = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];
const WEEKDAYS_SHORT = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

export default function PerformancesPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);
  const [monthMenuOpen, setMonthMenuOpen] = useState(false);
  const [activeMonthIndex, setActiveMonthIndex] = useState(0);
  const monthFilterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(API_BASE, { signal: controller.signal });
        if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);

        const data: EventsResponse = await res.json();
        const normalized = (data.events ?? []).slice().sort((a, b) => {
          const byDate = a.release_date.localeCompare(b.release_date);
          return byDate !== 0 ? byDate : a.time.localeCompare(b.time);
        });
        setEvents(normalized);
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

  const months = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => set.add(monthKey(e.release_date)));
    return Array.from(set).sort();
  }, [events]);

  const monthOptions = [
    { value: "all", label: "Все время" },
    ...months.map((month) => ({ value: month, label: monthLabel(month) })),
  ];
  const selectedMonthIndex = monthOptions.findIndex(
    (option) => option.value === selectedMonth,
  );

  useEffect(() => {
    if (!monthMenuOpen) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !monthFilterRef.current?.contains(event.target)
      ) {
        setMonthMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [monthMenuOpen]);

  const uniqueTitles = useMemo(() => {
    const seen = new Map<string, string>();
    events.forEach((e) => seen.set(e.id, e.name));
    return Array.from(seen.values()).sort((a, b) => a.localeCompare(b, "ru"));
  }, [events]);

  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          (selectedMonth === "all" || monthKey(e.release_date) === selectedMonth) &&
          (selectedTitle === null || e.name === selectedTitle),
      ),
    [events, selectedMonth, selectedTitle],
  );

  const grouped: GroupedDay[] = useMemo(() => {
    const map = new Map<string, Event[]>();
    filtered.forEach((e) => {
      const list = map.get(e.release_date) ?? [];
      list.push(e);
      map.set(e.release_date, list);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, evs]) => ({ date, events: evs }));
  }, [filtered]);

  return (
   <div className="afisha">
      <h1 className="afisha__heading">Афиша</h1>

      <div className="afisha__controls">
        <div className="afisha__filter" ref={monthFilterRef}>
          <button
            id="month-select"
            type="button"
            className="afisha__select"
            aria-label="Выбрать месяц"
            aria-haspopup="listbox"
            aria-expanded={monthMenuOpen}
            aria-controls="month-options"
            aria-activedescendant={
              monthMenuOpen ? `month-option-${activeMonthIndex}` : undefined
            }
            onClick={() => {
              if (!monthMenuOpen) {
                setActiveMonthIndex(Math.max(selectedMonthIndex, 0));
              }
              setMonthMenuOpen((open) => !open);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                if (!monthMenuOpen) {
                  setActiveMonthIndex(Math.max(selectedMonthIndex, 0));
                  setMonthMenuOpen(true);
                  return;
                }

                setActiveMonthIndex((index) =>
                  event.key === "ArrowDown"
                    ? (index + 1) % monthOptions.length
                    : (index - 1 + monthOptions.length) % monthOptions.length,
                );
              } else if (event.key === "Home" && monthMenuOpen) {
                event.preventDefault();
                setActiveMonthIndex(0);
              } else if (event.key === "End" && monthMenuOpen) {
                event.preventDefault();
                setActiveMonthIndex(monthOptions.length - 1);
              } else if (
                (event.key === "Enter" || event.key === " ") &&
                monthMenuOpen
              ) {
                event.preventDefault();
                setSelectedMonth(monthOptions[activeMonthIndex].value);
                setMonthMenuOpen(false);
              } else if (event.key === "Escape" && monthMenuOpen) {
                event.preventDefault();
                setMonthMenuOpen(false);
              }
            }}
          >
            {monthOptions[selectedMonthIndex]?.label ?? "Все время"}
          </button>
          {monthMenuOpen && (
            <ul
              id="month-options"
              className="afisha__month-options"
              role="listbox"
              aria-label="Выберите месяц"
            >
              {monthOptions.map((option, index) => (
                <li
                  key={option.value}
                  id={`month-option-${index}`}
                  className="afisha__month-option"
                  role="option"
                  aria-selected={selectedMonth === option.value}
                  data-active={activeMonthIndex === index}
                  onMouseEnter={() => setActiveMonthIndex(index)}
                  onClick={() => {
                    setSelectedMonth(option.value);
                    setMonthMenuOpen(false);
                  }}
                >
                  {option.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        {uniqueTitles.length > 0 && (
          <ul className="afisha__titles" aria-label="Все спектакли">
            {uniqueTitles.map((title) => (
              <li key={title} className="afisha__titles-item">
                <button
                  type="button"
                  className="afisha__title-button"
                  aria-pressed={selectedTitle === title}
                  onClick={() =>
                    setSelectedTitle((current) => (current === title ? null : title))
                  }
                >
                  {title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {loading && <p className="afisha__message">Загрузка…</p>}
      {!loading && error && (
        <p className="afisha__message afisha__message--error">Ошибка: {error}</p>
      )}
      {!loading && !error && grouped.length === 0 && (
        <p className="afisha__message">Спектакли не найдены.</p>
      )}

      {!loading && !error && grouped.length > 0 && (
        <div className="afisha__days">
          {grouped.map(({ date, events: dayEvents }) => (
            <section key={date} className="afisha__day">
              <div className="afisha__date">
                <span className="afisha__date-day">{dayNumber(date)}</span>
                <span className="afisha__date-month">{monthShort(date)}</span>
                <span className="afisha__date-weekday">, {weekdayShort(date)}</span>
              </div>

              <div className="afisha__events">
                {dayEvents.map((e) => (
                  <article
                    key={`${e.id}-${e.release_date}-${e.time}`}
                    className="afisha__event"
                  >
                    <div className="afisha__event-image-wrap">
                      <img
                        className="afisha__event-image"
                        src={e.image || e.image_thumb}
                        alt={e.name}
                        loading="lazy"
                        width={88}
                        height={120}
                      />
                    </div>

                    <div className="afisha__event-body">
                      {e.premiere && (
                        <span className="afisha__badge">Премьера</span>
                      )}
                      <h3 className="afisha__event-title">{e.name}</h3>
                      <p className="afisha__event-meta">
                        {e.time}, {e.place}
                      </p>
                      {e.url ? (
                        <a
                          className="afisha__buy"
                          href={e.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Купить билет
                        </a>
                      ) : (
                        <span className="afisha__buy afisha__buy--disabled">
                          Купить билет
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function parseISODate(iso: string): Date {
  // release_date is "YYYY-MM-DD" — parse as local date to avoid TZ shifts
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function dayNumber(iso: string): string {
  return String(parseISODate(iso).getDate()).padStart(2, "0");
}

function monthShort(iso: string): string {
  return MONTHS_GENITIVE[parseISODate(iso).getMonth()].slice(0, 3);
}

function weekdayShort(iso: string): string {
  return WEEKDAYS_SHORT[parseISODate(iso).getDay()];
}

function monthKey(iso: string): string {
  return iso.slice(0, 7); // "YYYY-MM"
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${MONTHS_NOMINATIVE[m - 1]} ${y}`;
}

interface GroupedDay {
  date: string; // "YYYY-MM-DD"
  events: Event[];
}