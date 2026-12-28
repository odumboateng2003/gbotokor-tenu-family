import { useEffect, useState } from "react";
import { collection, doc, getDocs, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { branches } from "../data/foundation";
import { useSearchParams } from "react-router-dom";

type Member = { id: string; fullName: string; generationLevel: number; branchId: number; parentId: string };

const field = "mt-1 block w-full rounded border border-royal bg-white p-3";
const empty = { fullName: "", gender: "", lifeStatus: "Unknown", phone: "", dateOfBirth: "" };

export default function AddMember() {
  const { user, profile } = useAuth();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [form, setForm] = useState(empty);
  const [params] = useSearchParams();
const [parentId, setParentId] = useState(params.get("parent") ?? "");
  const [branch, setBranch] = useState(0);
  const [find, setFind] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = () =>
    getDocs(collection(db, "familyMembers"))
      .then((s) => setMembers(s.docs.filter((d) => !d.data().archived).map((d) => ({ ...d.data(), id: d.id }) as Member)))
      .catch(() => setMessage("Could not load members. Check the rules."));
  useEffect(() => {
    load();
  }, []);

  if (!members) return <p className="p-8">{message || "Loading..."}</p>;

  const parent = members.find((m) => m.id === parentId);
  const branchId = parent?.branchId || branch;
  const set = (key: keyof typeof empty, value: string) => setForm({ ...form, [key]: value });

  async function save() {
    const fullName = form.fullName.trim();
    if (!fullName) return setMessage("Enter the name.");
    if (members!.length && !parent) return setMessage("Choose the parent.");
    const same = members!.some((m) => m.parentId === parentId && m.fullName.toLowerCase() === fullName.toLowerCase());
    if (same && !window.confirm("This parent already has a child with this name. Add anyway?")) return;

    setBusy(true);
    const ref = doc(collection(db, "familyMembers"));
    const batch = writeBatch(db);
    batch.set(ref, {
      fullName,
      parentId,
      branchId,
      generationLevel: parent ? parent.generationLevel + 1 : 1,
      gender: form.gender,
      lifeStatus: form.lifeStatus,
      archived: false,
      createdBy: user!.uid,
      createdAt: serverTimestamp(),
    });
    if (form.phone || form.dateOfBirth)
      batch.set(doc(db, "memberPrivate", ref.id), { phone: form.phone.trim(), dateOfBirth: form.dateOfBirth });
    batch.set(doc(db, "activityLogs", ref.id), {
      userId: user!.uid,
      userName: profile!.fullName,
      action: "Member added",
      entityId: ref.id,
      name: fullName,
      branchId,
      timestamp: serverTimestamp(),
    });
    try {
      await batch.commit();
      setForm(empty);
      setMessage(`${fullName} was added.`);
      await load();
    } catch {
      setMessage("Not saved. Check the phone number format and the rules.");
    }
    setBusy(false);
  }

  return (
  <main className="grid gap-6 p-4 lg:p-8 xl:grid-cols-3">
<div className="grid content-start gap-4 md:grid-cols-2 xl:col-span-2 [&>h1]:col-span-full">
      <h1 className="text-3xl font-bold">Add Family Member</h1>
      <label className="block">Full name
        <input className={field} maxLength={100} value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
      </label>
      {members.length === 0 ? (
        <p>This first person will be the founder (Generation 1).</p>
      ) : (
        <>
          <label className="block">Find parent
            <input className={field} value={find} onChange={(e) => setFind(e.target.value)} />
          </label>
          <label className="block">Parent
            <select className={field} value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">Choose a parent</option>
              {members
                .filter((m) => m.id === parentId || m.fullName.toLowerCase().includes(find.toLowerCase()))
                .map((m) => <option key={m.id} value={m.id}>{m.fullName} (Generation {m.generationLevel})</option>)}
            </select>
          </label>
        </>
      )}
      <label className="block">Branch
        <select className={field} value={branchId} disabled={!!parent?.branchId} onChange={(e) => setBranch(Number(e.target.value))}>
          <option value={0}>Founders (above the branches)</option>
          {branches.map((name, i) => <option key={name} value={i + 1}>{i + 1}. {name}</option>)}
        </select>
      </label>
      <label className="block">Life status
        <select className={field} value={form.lifeStatus} onChange={(e) => set("lifeStatus", e.target.value)}>
          <option>Unknown</option><option>Living</option><option>Deceased</option>
        </select>
      </label>
      <label className="block">Gender (optional)
        <select className={field} value={form.gender} onChange={(e) => set("gender", e.target.value)}>
          <option value="">Not recorded</option><option>Male</option><option>Female</option>
        </select>
      </label>
      <label className="block">Phone number (optional)
        <input type="tel" className={field} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
      </label>
      <label className="block">Date of birth (optional)
        <input type="date" className={field} max={new Date().toISOString().slice(0, 10)} value={form.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} />
      </label>
      <button disabled={busy} onClick={save} className="rounded bg-navy px-6 py-3 text-white disabled:opacity-60">
        {busy ? "Saving..." : "Save member"}
      </button>
      <p role="status">{message}</p>
    </div>
<aside className="rounded-2xl bg-navy p-8 text-center text-white">
  <img src="/brand/emblem.svg" alt="" className="mx-auto w-40" />
  <p className="mt-6 font-display text-xl">{parent ? parent.fullName : "Choose a parent"}</p>
  <div className="mx-auto my-2 h-8 w-0.5 bg-gold" />
  <p className="rounded border border-gold p-3">{form.fullName || "New member"}</p>
  {parent && (
    <p className="mt-4 text-sm">
      Already recorded: {members.filter((m) => m.parentId === parent.id).map((m) => m.fullName).join(", ") || "none"}
    </p>
  )}
</aside>
</main>
  );
}