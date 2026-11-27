import { Routes, Route, Link } from "react-router-dom";
import PerformancesPage from "./pages/PerformancesPage";
import './App.css'

function App() {
  return( 
    <Routes>
      <Route path="/test" element={<PerformancesPage />} />
        <Route
          path="*"
          element={
            <div style={{ padding: 24 }}>
              <p>Home</p>
              <Link to="/test">Go to /test</Link>
            </div>
          }
        />
    </Routes>
  )
}

export default App
