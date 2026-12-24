import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { profile } = useAuth();
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Welcome, {profile?.fullName}</h1>
      <p className="mt-2">Role: {profile?.role}</p>
      <button onClick={() => signOut(auth)} className="mt-6 rounded-lg bg-royal px-5 py-3 text-white">Log out</button>
    </main>
  );
}