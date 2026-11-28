import { Routes, Route, Link } from "react-router-dom";
import Header from "./components/Header";
import IndexPage from "./pages/index";
import PerformancesPage from "./pages/PerformancesPage";
import ContactsPage from "./pages/ContactsPage";
import TheaterPage from "./pages/TheaterPage";
import AfishaPage from "./pages/AfishaPage";
import MenuPage from "./pages/MenuPage";
import "./App.css";

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<IndexPage />} />
        <Route path="/performances" element={<PerformancesPage />} />
        <Route path="/collective" element={<TheaterPage />} />
        <Route path="/afisha" element={<AfishaPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route
          path="*"
          element={
            <div style={{ padding: 24 }}>
              <p>Страница не найдена</p>
              <Link to="/">На главную</Link>
            </div>
          }
        />
      </Routes>
    </>
  );
}

export default App;