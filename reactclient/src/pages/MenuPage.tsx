import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const menuSections = [
  {
    number: "01",
    title: "Смотреть",
    links: [
      { label: "Афиша", to: "/afisha" },
      { label: "Репертуар", to: "/performances" },
    ],
  },
  {
    number: "02",
    title: "Знакомиться",
    links: [
      { label: "Коллектив", to: "/collective" },
      { label: "Контакты", to: "/contacts" },
    ],
  },
];

export default function MenuPage() {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(
    () => Boolean(location.state?.openSearch),
  );
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const visibleSections = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("ru-RU");
    if (!normalizedQuery) return menuSections;

    return menuSections
      .map((section) => ({
        ...section,
        links: section.links.filter((link) =>
          link.label.toLocaleLowerCase("ru-RU").includes(normalizedQuery),
        ),
      }))
      .filter((section) => section.links.length > 0);
  }, [query]);

  return (
    <main className="menu-page">
      <header className="menu-page__header">
        <Link className="menu-page__logo" to="/" aria-label="Мастерская — главная">
          Мастерская
        </Link>
        <div className="menu-page__actions">
          <Link className="menu-page__support" to="/contacts">
            Поддержите нас
          </Link>
          <button
            className="menu-page__icon-button"
            type="button"
            aria-label={searchOpen ? "Закрыть поиск" : "Поиск по разделам"}
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((open) => !open);
              setQuery("");
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" />
            </svg>
          </button>
          <Link className="menu-page__close" to="/" aria-label="Закрыть меню">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m4 4 16 16M20 4 4 20" />
            </svg>
          </Link>
        </div>
      </header>

      {searchOpen && (
        <div className="menu-page__search">
          <label className="menu-page__search-label" htmlFor="menu-search">
            Поиск по разделам
          </label>
          <input
            ref={searchInputRef}
            id="menu-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Например, афиша"
          />
        </div>
      )}

      <nav className="menu-page__navigation" aria-label="Основная навигация">
        {visibleSections.map((section) => (
          <section className="menu-page__section" key={section.number}>
            <h2 className="menu-page__section-title">
              {section.number} / {section.title}
            </h2>
            <div className="menu-page__links">
              {section.links.map((link) => (
                <Link className="menu-page__link" key={link.to} to={link.to}>
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        ))}

        {visibleSections.length === 0 && (
          <p className="menu-page__empty">Ничего не найдено</p>
        )}

        <section className="menu-page__pitching" aria-labelledby="pitching-title">
          <h2 id="pitching-title" className="menu-page__section-title">
            03 / Создавать
          </h2>
          <Link className="menu-page__pitching-link" to="/contacts">
            <span>Питчинг</span>
            <span className="menu-page__pitching-route">
              От эскиза
              <svg viewBox="0 0 400 12" aria-hidden="true">
                <path d="M1 6h394m-8-5 8 5-8 5" />
              </svg>
              к сцене
            </span>
          </Link>
        </section>
      </nav>

      <footer className="menu-page__footer">
        <Link className="menu-page__wordmark" to="/collective">
          Брусникина
        </Link>
      </footer>
    </main>
  );
}
