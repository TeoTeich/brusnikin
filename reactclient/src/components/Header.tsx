import { IoSearchSharp, IoMenuSharp, IoCloseSharp } from "react-icons/io5";
import { Link, useLocation } from "react-router-dom";

export default function Header() {
  const isMenuPage = useLocation().pathname === "/menu";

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
      <Link
        className="site-header__icon-link"
        to={isMenuPage ? "/" : "/menu"}
      >
        {isMenuPage ? <IoCloseSharp size={40} /> : <IoMenuSharp size={40} />}
      </Link>
    </header>
  );
}