import { Navigate, Route, Routes } from "react-router-dom";;
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ComingSoon from "./pages/ComingSoon";
import DashboardLayout from "./components/DashboardLayout";
import Logo from "./components/Logo"; 
import Settings from "./pages/Settings";
import AddMember from "./pages/AddMember";
import Members from "./pages/Members";
import { usePresence } from "./lib/presence";
import Help from "./pages/Help";
import Activity from "./pages/Activity";
import Admins from "./pages/Admins";
import Tree from "./pages/Tree";

export default function App() {
  usePresence();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tree" element={<Navigate to="/dashboard/tree" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="settings" element={<Settings />} />
        <Route path="add-member" element={<AddMember />} />
<Route path="members" element={<Members />} />
<Route path="help" element={<Help />} />
<Route path="activity" element={<Activity />} />
<Route path="tree" element={<Tree />} />
<Route path="administrators" element={<Admins />} />
  <Route index element={<Dashboard />} />
  <Route path="*" element={<ComingSoon />} />
</Route>
        <Route path="*" element={<ComingSoon />} />
      </Routes>
      <footer className="bg-navy px-4 py-6 text-center text-white mt-auto">
        <Logo size="mx-auto mb-2 h-16 w-16" />
        Gbotokor Tenu Family Generation Foundation, Kodzi
      </footer>
    </div>
  );
}