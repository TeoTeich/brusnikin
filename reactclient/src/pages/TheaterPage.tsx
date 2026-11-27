import { useEffect, useState } from "react";
import type {
  TheaterData,
  Person,
  Section,
} from "../interfaces";
import "./TheaterPage.css";

const API_BASE = "https://api.masterbrus.com/performance_team_members";

export default function TheaterPage() {
  const [data, setData] = useState<TheaterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(API_BASE, { signal: controller.signal });
        if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);

        const json: TheaterData = await res.json();
        setData(json);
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

  if (loading) return <p className="theater__message">Загрузка…</p>;
  if (error)
    return (
      <p className="theater__message theater__message--error">Ошибка: {error}</p>
    );
  if (!data) return null;

  const { history_section: history, brusnikin_section: founder } = data;

  return (
    <div className="theater">
      <h1 className="theater__heading">Мастерская Брусникина</h1>

      {data.image && (
        <img
          className="theater__hero"
          src={data.image}
          alt="Мастерская Брусникина"
        />
      )}
      {data.description && (
        <p className="theater__description" dangerouslySetInnerHTML={{ __html: data.description }} />
      )}

      {history && (
        <section className="theater__section">
          <h2 className="theater__section-title">{history.title}</h2>
          <div
            className="theater__description"
            dangerouslySetInnerHTML={{ __html: history.description }}
          />

          <div className="theater__contacts">
            {history.phone && (
              <p className="theater__contact">
                <strong>Телефон:</strong> {history.phone}
              </p>
            )}
            {history.email && (
              <p className="theater__contact">
                <strong>Email:</strong> {history.email}
              </p>
            )}
            {history.facebook && (
              <p className="theater__contact">
                <strong>Facebook:</strong>{" "}
                <a href={history.facebook} target="_blank" rel="noreferrer">
                  {history.facebook}
                </a>
              </p>
            )}
            {history.instagram && (
              <p className="theater__contact">
                <strong>Instagram:</strong>{" "}
                <a href={history.instagram} target="_blank" rel="noreferrer">
                  {history.instagram}
                </a>
              </p>
            )}
          </div>
        </section>
      )}

      {founder && (
        <section className="theater__section">
          <h2 className="theater__section-title">Основатель</h2>
          <article className="person person--founder">
            <img
              className="person__image"
              src={founder.image}
              alt={founder.full_name}
              loading="lazy"
            />
            <div className="person__body">
              <h3 className="person__name">{founder.full_name}</h3>
              {founder.work_description && (
                <p className="person__role">{founder.work_description}</p>
              )}
              {founder.preview_text && (
                <p
                  className="person__preview"
                  dangerouslySetInnerHTML={{ __html: founder.preview_text }}
                />
              )}
            </div>
          </article>
        </section>
      )}

      <TeamSection section={data.masters_section} />
      <TeamSection section={data.main_section} />
      <TeamSection section={data.second_course_section as Section} />
      <TeamSection section={data.junior_course_section} />
    </div>
  );
}

function TeamSection({ section }: { section?: Section }) {
  if (!section?.team_members?.length) return null;

  return (
    <section className="theater__section">
      <h2 className="theater__section-title">{section.title}</h2>
      {section.description && (
        <p
          className="theater__description"
          dangerouslySetInnerHTML={{ __html: section.description }}
        />
      )}

      <div className="theater__list">
        {section.team_members.map((person) => (
          <PersonCard key={person.id} person={person} />
        ))}
      </div>
    </section>
  );
}

function PersonCard({ person }: { person: Person }) {
  return (
    <article className="person">
      <img
        className="person__image"
        src={person.image || person.image_thumb}
        alt={person.full_name}
        loading="lazy"
      />
      <div className="person__body">
        <h3 className="person__name">{person.full_name}</h3>
        {person.work_description && (
          <p className="person__role">{person.work_description}</p>
        )}
        {person.preview_text && (
          <p
            className="person__preview"
            dangerouslySetInnerHTML={{ __html: person.preview_text }}
          />
        )}
      </div>
    </article>
  );
}