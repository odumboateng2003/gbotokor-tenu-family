import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ComingSoon from "./pages/ComingSoon";
import DashboardLayout from "./components/DashboardLayout";
export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
  <Route index element={<Dashboard />} />
  <Route path="*" element={<ComingSoon />} />
</Route>
        <Route path="*" element={<ComingSoon />} />
      </Routes>
      <footer className="bg-navy px-4 py-6 text-center text-white mt-auto">
        Gbotokor Tenu Family Generation Foundation, Kodzi
      </footer>
    </div>
  );
}