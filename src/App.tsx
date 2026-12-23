import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ComingSoon from "./pages/ComingSoon";

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<ComingSoon />} />
      </Routes>
      <footer className="bg-navy px-4 py-6 text-center text-white">
        Gbotokor Tenu Family Generation Foundation, Kodzi
      </footer>
    </div>
  );
}