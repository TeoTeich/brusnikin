import { Routes, Route, Link, Navigate } from "react-router-dom";
import Header from "./components/Header";
import IndexPage from "./pages/index";
import PerformancesPage from "./pages/PerformancesPage";
import "./App.css";

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<IndexPage />} />
        <Route path="/performances" element={<PerformancesPage />} />
        {/* алиас на старый путь, чтобы существующие ссылки не сломались */}
        <Route path="/test" element={<Navigate to="/performances" replace />} />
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