import { useEffect, useState } from "react";
import { collection, getCountFromServer, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import type { QueryConstraint } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { branches } from "../data/foundation";
import PieChart from "../components/PieChart";
import AdminActivity from "../components/AdminActivity";
const members = collection(db, "familyMembers");
const card = "rounded-xl bg-white p-5 shadow-sm";

async function count(...filters: QueryConstraint[]) {
  const snap = await getCountFromServer(query(members, where("archived", "==", false), ...filters));
  return snap.data().count;
}

function ageFrom(dob: string) {
  const born = new Date(dob);
  const now = new Date();
  const before = now.getMonth() < born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() < born.getDate());
  return now.getFullYear() - born.getFullYear() - (before ? 1 : 0);
}

async function loadPeople() {
  const [male, female, secret, dead] = await Promise.all([
    count(where("gender", "==", "Male")),
    count(where("gender", "==", "Female")),
    getDocs(collection(db, "memberPrivate")),
    getDocs(members),
  ]);
  const deceasedIds = new Set(dead.docs.filter((d) => d.data().archived || d.data().lifeStatus === "Deceased").map((d) => d.id));
  const ages = secret.docs
    .filter((d) => d.data().dateOfBirth && !deceasedIds.has(d.id))
    .map((d) => ageFrom(d.data().dateOfBirth));
  return {
    male,
    female,
    children: ages.filter((a) => a < 18).length,
    adults: ages.filter((a) => a >= 18 && a < 60).length,
    older: ages.filter((a) => a >= 60).length,
  };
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
    recent: recent.docs.filter((d) => !d.data().archived).map((d) => ({ id: d.id, name: d.data().fullName as string })),
  };
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Awaited<ReturnType<typeof loadStats>> | null>(null);
  const [people, setPeople] = useState<Awaited<ReturnType<typeof loadPeople>> | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadStats().then(setStats).catch(() => setError(true));
    loadPeople().then(setPeople).catch(() => setError(true));
  }, []);

  if (error) return <p className="p-8">Could not load the figures. Check your connection and Firestore rules.</p>;
  if (!stats || !people) return <p className="p-8">Loading...</p>;

  const totals = [
    ["Total members", stats.total],
    ["Family branches", branches.length],
    ["Generations", stats.generations],
    ["Living", stats.living],
    ["Deceased", stats.deceased],
    ["Male", people.male],
    ["Female", people.female],
    ["Children", people.children],
    ["Adults", people.adults],
    ["Older people", people.older],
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <PieChart title="Life status" slices={[
          { label: "Living", value: stats.living, color: "#234d3c" },
          { label: "Deceased", value: stats.deceased, color: "#102a43" },
          { label: "Unknown", value: stats.total - stats.living - stats.deceased, color: "#b38b36" },
        ]} />
        <PieChart title="Male and female" slices={[
          { label: "Male", value: people.male, color: "#102a43" },
          { label: "Female", value: people.female, color: "#b38b36" },
          { label: "Not recorded", value: stats.total - people.male - people.female, color: "#cbd5e1" },
        ]} />
        <PieChart title="Age groups" slices={[
          { label: "Children", value: people.children, color: "#234d3c" },
          { label: "Adults", value: people.adults, color: "#102a43" },
          { label: "Older people", value: people.older, color: "#b38b36" },
          { label: "Not recorded", value: stats.total - stats.deceased - people.children - people.adults - people.older, color: "#cbd5e1" },
        ]} />
      </div>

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

      <section className={card}>
        <h2 className="mb-2 text-xl font-bold">Recently added</h2>
        {stats.recent.length === 0 && <p>No family members have been added yet.</p>}
        <ul>
          {stats.recent.map((m) => (
            <li key={m.id}>{m.name}</li>
          ))}
        </ul>
      </section>
      {profile?.role === "superAdmin" && <AdminActivity />}
    </main>
  );
}