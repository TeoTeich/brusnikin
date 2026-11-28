import { Routes, Route, Link, useLocation } from "react-router-dom";
import { useLayoutEffect } from "react";
import Header from "./components/Header";
import IndexPage from "./pages/index";
import PerformancesPage from "./pages/PerformancesPage";
import ContactsPage from "./pages/ContactsPage";
import TheaterPage from "./pages/TheaterPage";
import AfishaPage from "./pages/AfishaPage";
import MenuPage from "./pages/MenuPage";
import PitchingPage from "./pages/PitchingPage";
import "./App.css";
import PerformancePage from "./pages/PerformancePage";

function App() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    document.documentElement.dataset.page = pathname;

    return () => {
      delete document.documentElement.dataset.page;
    };
  }, [pathname]);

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
        <Route path="/pitching" element={<PitchingPage />} />
        <Route path="/performances/:id" element={<PerformancePage />} />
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