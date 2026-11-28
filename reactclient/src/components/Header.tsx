import { IoSearchSharp, IoMenuSharp } from "react-icons/io5";

export default function Header() {
  return (
    <header className="site-header">
        <button className="support-us-button">Поддержите нас</button>
        <IoSearchSharp size={40} />
        <IoMenuSharp size={40}/>
    </header>
  );
}