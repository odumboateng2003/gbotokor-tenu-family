import { useState } from "react";
import { collection, doc, serverTimestamp, writeBatch } from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { branches } from "../data/foundation";

type Props = { member: DocumentData; lockBranch: boolean; onDone: () => void };
const field = "mt-1 block w-full rounded border border-royal bg-white p-2";

export default function EditMember({ member, lockBranch, onDone }: Props) {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({
    fullName: member.fullName as string,
    branchId: member.branchId as number,
    lifeStatus: member.lifeStatus as string,
    gender: (member.gender ?? "") as string,
    phone: (member.phone ?? "") as string,
    dateOfBirth: (member.dateOfBirth ?? "") as string,
  });
  const [message, setMessage] = useState("");

  async function save() {
    const { phone, dateOfBirth, ...details } = { ...form, fullName: form.fullName.trim() };
    if (!details.fullName) return setMessage("Enter the name.");
    setMessage("Saving...");
    const log = doc(collection(db, "activityLogs"));
    const batch = writeBatch(db);
    batch.update(doc(db, "familyMembers", member.id), { ...details, lastLogId: log.id, updatedBy: user!.uid, updatedAt: serverTimestamp() });
    batch.set(doc(db, "memberPrivate", member.id), { phone: phone.trim(), dateOfBirth });
    batch.set(log, {
      userId: user!.uid,
      userName: profile!.fullName,
      action: "Member updated",
      entityId: member.id,
      name: details.fullName,
      branchId: details.branchId,
      previous: { fullName: member.fullName, branchId: member.branchId, lifeStatus: member.lifeStatus, gender: member.gender },
      changes: details,
      timestamp: serverTimestamp(),
    });
    try {
      await batch.commit();
      onDone();
    } catch {
      setMessage("Not saved. Check the phone number and the rules.");
    }
  }

  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <label>Full name
        <input className={field} value={form.fullName} maxLength={100} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
      </label>
      <label>Branch
        <select className={field} disabled={lockBranch} value={form.branchId} onChange={(e) => setForm({ ...form, branchId: Number(e.target.value) })}>
          <option value={0}>Founders</option>
          {branches.map((name, i) => <option key={name} value={i + 1}>{i + 1}. {name}</option>)}
        </select>
      </label>
      <label>Life status
        <select className={field} value={form.lifeStatus} onChange={(e) => setForm({ ...form, lifeStatus: e.target.value })}>
          <option>Unknown</option><option>Living</option><option>Deceased</option>
        </select>
      </label>
      <label>Gender
        <select className={field} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
          <option value="">Not recorded</option><option>Male</option><option>Female</option>
        </select>
      </label>
      <label>Phone number
        <input type="tel" className={field} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </label>
      <label>Date of birth
        <input type="date" className={field} value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
      </label>
      <div className="flex gap-3">
        <button onClick={save} className="rounded bg-navy px-5 py-2 text-white">Save changes</button>
        <button onClick={onDone} className="underline">Cancel</button>
      </div>
      <p role="status">{message}</p>
    </div>
  );
}