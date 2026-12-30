import { useEffect, useState } from "react";
import { collection, deleteField, doc, onSnapshot, serverTimestamp, Timestamp, writeBatch } from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { sendPasswordResetEmail } from "firebase/auth";
import AddAdmin from "../components/AddAdmin";


const button = "rounded-lg px-3 py-2 text-sm font-semibold";

export default function Admins() {
  const { user, profile } = useAuth();
  const [admins, setAdmins] = useState<DocumentData[]>([]);
  const [search, setSearch] = useState("");
  const [days, setDays] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const isSuper = profile?.role === "superAdmin";

  useEffect(() => {
    if (!isSuper) return;
    return onSnapshot(collection(db, "users"), (s) => setAdmins(s.docs.map((d) => ({ ...d.data(), id: d.id }))));
  }, [isSuper]);

  if (!isSuper) return <p className="p-8">Only the Super Admin can use this page.</p>;

  async function act(a: DocumentData, action: string, change: Record<string, unknown> | null) {
    if (!window.confirm(`${action}: ${a.fullName}?`)) return;
    const batch = writeBatch(db);
    if (change) batch.update(doc(db, "users", a.id), change);
    else batch.delete(doc(db, "users", a.id));
    batch.set(doc(collection(db, "activityLogs")), {
      userId: user!.uid,
      userName: profile!.fullName,
      action,
      entityId: a.id,
      name: a.fullName,
      timestamp: serverTimestamp(),
    });
    try {
      await batch.commit();
      setMessage("Done.");
    } catch {
      setMessage("Not saved. Check the rules.");
    }
  }

  function suspend(a: DocumentData) {
    const period = days[a.id] ?? 1;
    act(a, "Admin suspended", period
      ? { status: "active", suspendedUntil: Timestamp.fromMillis(Date.now() + period * 86400000), online: false }
      : { status: "inactive", suspendedUntil: deleteField(), online: false });
  }

  return (
    <main className="space-y-4 p-4 lg:p-8">
      <h1 className="text-3xl font-bold">Administrator Management</h1>
      <AddAdmin />
      <input type="search" aria-label="Search admins" placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-royal bg-white p-3" />
      <p role="status">{message}</p>
      <ul className="grid gap-4 md:grid-cols-2">
        {admins
          .filter((a) => `${a.fullName} ${a.email}`.toLowerCase().includes(search.toLowerCase()))
          .map((a) => {
            const timed = a.suspendedUntil && a.suspendedUntil.toMillis() > Date.now();
            const blocked = timed || a.status !== "active";
            return (
              <li key={a.id} className="rounded-xl border-t-4 border-gold bg-white p-5 shadow-sm">
                <h2 className="text-xl font-bold">{a.fullName}</h2>
                <p>{a.email}</p>
                <button
  onClick={() =>
    sendPasswordResetEmail(auth, a.email)
      .then(() => setMessage(`Reset link sent to ${a.email}.`))
      .catch(() => setMessage("Could not send the link."))
  }
  className="font-semibold underline"
>
  Send password reset
</button>
                <p>{a.role === "superAdmin" ? "Super Admin" : "Administrator"}</p>
                <p className="mt-2 font-semibold">
                  {timed ? `Suspended until ${a.suspendedUntil.toDate().toLocaleString("en-GB")}` : blocked ? "Suspended permanently" : "Active"}
                </p>

{profile?.owner && a.id !== user!.uid && (
  <button
    onClick={() =>
      a.role === "superAdmin"
        ? act(a, "Admin demoted", { role: "admin" })
        : act(a, "Admin promoted", { role: "superAdmin" })
    }
    className={`${button} mt-3 border border-royal`}
  >
    {a.role === "superAdmin" ? "Make Admin" : "Make Super Admin"}
  </button>
)}

                {a.role !== "superAdmin" && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {blocked ? (
                      <button onClick={() => act(a, "Admin restored", { status: "active", suspendedUntil: deleteField() })} className={`${button} bg-forest text-white`}>
                        Lift suspension
                      </button>
                    ) : (
                      <>
                        <select aria-label="Suspension period" value={days[a.id] ?? 1} onChange={(e) => setDays({ ...days, [a.id]: Number(e.target.value) })} className="rounded-lg border border-royal p-2">
                          <option value={1}>1 day</option>
                          <option value={7}>7 days</option>
                          <option value={30}>30 days</option>
                          <option value={0}>Permanent</option>
                        </select>
                        <button onClick={() => suspend(a)} className={`${button} bg-gold text-navy`}>Suspend</button>
                      </>
                    )}
                    <button onClick={() => act(a, "Admin removed", null)} className={`${button} bg-red-700 text-white`}>Delete</button>
                  </div>
                )}
              </li>
            );
          })}
      </ul>
    </main>
  );
}