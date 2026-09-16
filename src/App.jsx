import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import './App.css'
import Customers from "./pages/Customers";
import Companies from "./pages/Companies";
import Activities from "./pages/Activities";

function App() {
  return (
    <BrowserRouter>
      <div>
        <nav>
          <Link to="/">Customers</Link> |{" "}
          <Link to="/companies">Companies</Link> |{" "}
          <Link to="/activities">Activities</Link>
        </nav>

        <hr />

        <Routes>
          <Route path="/" element={<Customers />} />
          <Route path="/companies" element={<Companies />} />
          <Route path="/activities" element={<Activities />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;