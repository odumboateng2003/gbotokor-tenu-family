import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return <p className="p-10 text-center">Loading...</p>;
  if (profile?.status !== "active") return <Navigate to="/login" replace />;
  return children;
}