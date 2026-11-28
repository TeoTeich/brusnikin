import { IoSearchSharp, IoMenuSharp } from "react-icons/io5";
import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header className="site-header">
      <Link className="support-us-button" to="/contacts">
        Поддержите нас
      </Link>
      <Link
        className="site-header__icon-link"
        to="/menu"
        state={{ openSearch: true }}
        aria-label="Поиск"
      >
        <IoSearchSharp size={40} />
      </Link>
      <Link className="site-header__icon-link" to="/menu" aria-label="Открыть меню">
        <IoMenuSharp size={40} />
      </Link>
    </header>
  );
}