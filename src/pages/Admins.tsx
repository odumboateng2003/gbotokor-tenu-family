import { useEffect, useState } from "react";
import { collection, deleteField, doc, onSnapshot, serverTimestamp, Timestamp, writeBatch } from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { db } from "../lib/firebase";
import { sendReset } from "../lib/reset";
import { useAuth } from "../context/AuthContext";
import AddAdmin from "../components/AddAdmin";

const button = "w-full rounded-lg px-3 py-2 text-sm font-semibold";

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

  async function act(a: DocumentData, action: string, change: Record<string, unknown>) {
    if (!window.confirm(`${action}: ${a.fullName}?`)) return;
    const batch = writeBatch(db);
    batch.update(doc(db, "users", a.id), change);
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

  const reset = (email: string) =>
    sendReset(email)
      .then(() => setMessage(`Reset link sent to ${email}.`))
      .catch(() => setMessage("Could not send the link."));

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
            const removed = a.status === "removed";
            const blocked = timed || a.status !== "active";
            const isAdminOnly = a.role !== "superAdmin";
            const period = days[a.id] ?? 1;
            return (
              <li key={a.id} className="flex flex-col rounded-xl border-t-4 border-gold bg-white p-5 shadow-sm">
                <h2 className="text-xl font-bold">{a.fullName}</h2>
                <p className="break-all">{a.email}</p>
                <p>{isAdminOnly ? "Administrator" : "Super Admin"}</p>
                <p className="mt-2 font-semibold">
                  {removed ? "Removed" : timed ? `Suspended until ${a.suspendedUntil.toDate().toLocaleString("en-GB")}` : blocked ? "Suspended permanently" : "Active"}
                </p>
                <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                  <button onClick={() => reset(a.email)} className={`${button} border border-royal`}>Send password reset</button>
                  {profile?.owner && a.id !== user!.uid && !blocked && (
                    <button onClick={() => act(a, isAdminOnly ? "Admin promoted" : "Admin demoted", { role: isAdminOnly ? "superAdmin" : "admin" })} className={`${button} border border-royal`}>
                      {isAdminOnly ? "Make Super Admin" : "Make Admin"}
                    </button>
                  )}
                  {isAdminOnly && !blocked && (
                    <>
                      <select aria-label="Suspension period" value={period} onChange={(e) => setDays({ ...days, [a.id]: Number(e.target.value) })} className="rounded-lg border border-royal p-2">
                        <option value={1}>1 day</option>
                        <option value={7}>7 days</option>
                        <option value={30}>30 days</option>
                        <option value={0}>Permanent</option>
                      </select>
                      <button
                        onClick={() =>
                          act(a, "Admin suspended", period
                            ? { suspendedUntil: Timestamp.fromMillis(Date.now() + period * 86400000), online: false }
                            : { status: "inactive", suspendedUntil: deleteField(), online: false })
                        }
                        className={`${button} bg-gold text-navy`}
                      >
                        Suspend
                      </button>
                    </>
                  )}
                  {isAdminOnly && blocked && (
                    <button onClick={() => act(a, "Admin restored", { status: "active", suspendedUntil: deleteField() })} className={`${button} bg-forest text-white`}>
                      {removed ? "Add back" : "Lift suspension"}
                    </button>
                  )}
                  {isAdminOnly && !removed && (
                    <button onClick={() => act(a, "Admin removed", { status: "removed", suspendedUntil: deleteField(), online: false })} className={`${button} col-span-2 bg-red-700 text-white`}>
                      Remove
                    </button>
                  )}
                </div>
              </li>
            );
          })}
      </ul>
    </main>
  );
}