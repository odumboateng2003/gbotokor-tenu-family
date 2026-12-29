import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function AdminActivity() {
  const [admins, setAdmins] = useState<DocumentData[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [search, setSearch] = useState("");



  useEffect(() => {
    const stop = onSnapshot(collection(db, "users"), (s) => setAdmins(s.docs.map((d) => ({ ...d.data(), id: d.id }))));
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      stop();
      clearInterval(timer);
    };
  }, []);

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-2 text-xl font-bold">Admin logins</h2>
      <input type="search" aria-label="Search admins" placeholder="Search admins" value={search} onChange={(e) => setSearch(e.target.value)} className="mb-3 w-full rounded-lg border border-royal p-2" />
      <ul className="space-y-2">
        {admins.filter((a) => a.fullName.toLowerCase().includes(search.toLowerCase())).map((a) => {
          const online = a.online && a.lastSeen && now - a.lastSeen.toMillis() < 5 * 60000;
          return (
            <li key={a.id} className="flex flex-wrap items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${online ? "bg-green-500" : "bg-gray-300"}`} />
              <span className="font-semibold">{a.fullName}</span>
              <span>{online ? "Active now" : "Offline"}</span>
              <span className="ml-auto text-sm">
                {a.lastLogin ? `Last login: ${a.lastLogin.toDate().toLocaleString("en-GB")}` : "No login recorded"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}