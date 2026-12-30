import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { DocumentData } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";

export default function Activity() {
  const { profile } = useAuth();
  const { logs, markSeen } = useOutletContext<{ logs: DocumentData[]; markSeen: () => void }>();
  const [search, setSearch] = useState("");
  const [hidden, setHidden] = useState<string[]>(() => JSON.parse(localStorage.getItem("hiddenLogs") || "[]"));
const hide = (ids: string[]) => {
  localStorage.setItem("hiddenLogs", JSON.stringify(ids));
  setHidden(ids);
};

  useEffect(() => {
    markSeen();
  }, [logs.length]);

  if (profile?.role !== "superAdmin") return <p className="p-8">Only the Super Admin can see this page.</p>;

  const text = (l: DocumentData) => `${l.userName}: ${l.action}${l.action === "Admin login" ? "" : `, ${l.name}`}`;
  const shown = logs.filter((l) => !hidden.includes(l.id) && text(l).toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="max-w-3xl space-y-3 p-4 lg:p-8">
      <h1 className="text-3xl font-bold">Notifications</h1>
      <input type="search" aria-label="Search notifications" placeholder="Search by name or action" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-royal bg-white p-3" />
      {shown.length === 0 && <p>Nothing to show.</p>}
      <ul className="space-y-2">
        {shown.map((l) => (
          <li key={l.id} className="rounded-xl border-l-4 border-gold bg-white p-4 shadow-sm">
            <p className="font-semibold">{text(l)}</p>
            <p className="text-sm">{l.timestamp?.toDate().toLocaleString("en-GB")}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}