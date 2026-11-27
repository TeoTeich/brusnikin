import { Link, NavLink } from "react-router-dom";
import "./Header.css";

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__logo">
          МастерБрус
        </Link>

        <nav className="site-header__nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              "site-header__link" + (isActive ? " site-header__link--active" : "")
            }
          >
            Главная
          </NavLink>
          <NavLink
            to="/performances"
            className={({ isActive }) =>
              "site-header__link" + (isActive ? " site-header__link--active" : "")
            }
          >
            Репертуар
          </NavLink>
        </nav>
      </div>
    </header>
  );
}