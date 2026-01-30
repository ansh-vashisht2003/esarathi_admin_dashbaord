import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Rides from "./pages/Rides";
import Captain from "./pages/Captain";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/rides" element={<Rides />} />
        <Route path="/captains" element={<Captain />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
