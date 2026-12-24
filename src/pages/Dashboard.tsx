import { useEffect, useState } from "react";
import { collection, getCountFromServer, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import type { QueryConstraint } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { branches } from "../data/foundation";
import PieChart from "../components/PieChart";

const members = collection(db, "familyMembers");
const card = "rounded-xl bg-white p-5 shadow-sm";

async function count(...filters: QueryConstraint[]) {
  const snap = await getCountFromServer(query(members, where("archived", "==", false), ...filters));
  return snap.data().count;
}

async function loadStats() {
  const [total, living, deceased, perBranch, top, recent] = await Promise.all([
    count(),
    count(where("lifeStatus", "==", "Living")),
    count(where("lifeStatus", "==", "Deceased")),
    Promise.all(branches.map((_, i) => count(where("branchId", "==", i + 1)))),
    getDocs(query(members, orderBy("generationLevel", "desc"), limit(1))),
    getDocs(query(members, orderBy("createdAt", "desc"), limit(5))),
  ]);
  return {
    total,
    living,
    deceased,
    perBranch,
    generations: (top.docs[0]?.data().generationLevel as number) ?? 0,
    recent: recent.docs.map((d) => ({ id: d.id, name: d.data().fullName as string })),
  };
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Awaited<ReturnType<typeof loadStats>> | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadStats().then(setStats).catch(() => setError(true));
  }, []);

  if (error) return <p className="p-8">Could not load the figures. Check your connection and Firestore rules.</p>;
  if (!stats) return <p className="p-8">Loading...</p>;

  const totals = [
    ["Total members", stats.total],
    ["Family branches", branches.length],
    ["Generations", stats.generations],
    ["Living", stats.living],
    ["Deceased", stats.deceased],
  ];
  const largest = Math.max(1, ...stats.perBranch);

  return (
    <main className="space-y-6 p-4 lg:p-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {profile?.fullName}</h1>
        <p>{profile?.role === "superAdmin" ? "Super Admin" : "Administrator"}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {totals.map(([label, value]) => (
          <div key={label} className={`${card} border-t-4 border-gold`}>
            <p className="font-display text-3xl font-bold text-royal">{value}</p>
            <p>{label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Life status</h2>
          <PieChart
            slices={[
              { label: "Living", value: stats.living, color: "#1f3fa6" },
              { label: "Deceased", value: stats.deceased, color: "#0f1b3d" },
              { label: "Unknown", value: stats.total - stats.living - stats.deceased, color: "#c99a2e" },
            ]}
          />
        </section>

        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Members per branch</h2>
          {branches.map((name, i) => (
            <div key={name} className="mb-2">
              <div className="flex justify-between">
                <span>{name}</span>
                <span>{stats.perBranch[i]}</span>
              </div>
              <div className="h-2 rounded bg-cream">
                <div className="h-2 rounded bg-royal" style={{ width: `${(stats.perBranch[i] / largest) * 100}%` }} />
              </div>
            </div>
          ))}
        </section>
      </div>

      <section className={card}>
        <h2 className="mb-2 text-xl font-bold">Recently added</h2>
        {stats.recent.length === 0 && <p>No family members have been added yet.</p>}
        <ul>
          {stats.recent.map((m) => (
            <li key={m.id}>{m.name}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}