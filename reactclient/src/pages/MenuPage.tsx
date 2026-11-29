import { Link } from "react-router-dom";
import TGLogo from "../assets/icons/TGlogo.svg";
import VKLogo from "../assets/icons/VKlogo.svg";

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
  return (
    <main className="menu-page">
      <nav className="menu-page__navigation" aria-label="Основная навигация">
        {menuSections.map((section) => (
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

        <section className="menu-page__pitching" aria-labelledby="pitching-title">
          <h2 id="pitching-title" className="menu-page__section-title">
            03 / Создавать
          </h2>
          <Link className="menu-page__pitching-link" to="/pitching">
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
      <div className="menu-page__social-icons">
        <Link to="https://vk.com/brusnikintsy">
          <img src={VKLogo} alt="" />
        </Link>
        <Link to="https://t.me/brusnikintsy">
          <img src={TGLogo} alt="" />
        </Link>
      </div>
    </main>
  );
}
