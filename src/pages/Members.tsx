import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, doc, getDocs, serverTimestamp, writeBatch } from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { branches } from "../data/foundation";
import EditMember from "../components/EditMember";

const button = "rounded border border-royal px-3 py-2 font-semibold";

export default function Members() {
  const { user, profile } = useAuth();
  const [rows, setRows] = useState<DocumentData[] | null>(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("");
  const [archivedView, setArchivedView] = useState(false);
  const [editing, setEditing] = useState("");
  const [version, setVersion] = useState(0);
  const isSuper = profile?.role === "superAdmin";

  useEffect(() => {
    Promise.all([getDocs(collection(db, "familyMembers")), getDocs(collection(db, "memberPrivate"))])
      .then(([members, secret]) => {
        const extra = new Map(secret.docs.map((d) => [d.id, d.data()]));
        setRows(members.docs.map((d) => ({ ...d.data(), ...extra.get(d.id), id: d.id })));
      })
      .catch(() => setMessage("Could not load members."));
  }, [version]);

  if (!rows) return <p className="p-8">{message || "Loading..."}</p>;

  async function setArchived(m: DocumentData, archived: boolean) {
    if (archived && rows!.some((x) => x.parentId === m.id && !x.archived))
      return setMessage(`Archive the children of ${m.fullName} first.`);
    if (!archived && rows!.some((x) => x.id === m.parentId && x.archived))
      return setMessage("Restore the parent first.");
    if (!window.confirm(`${archived ? "Archive" : "Restore"} ${m.fullName}?`)) return;
    const log = doc(collection(db, "activityLogs"));
    const batch = writeBatch(db);
    batch.update(doc(db, "familyMembers", m.id), { archived, lastLogId: log.id, updatedBy: user!.uid, updatedAt: serverTimestamp() });
    batch.set(log, {
      userId: user!.uid,
      userName: profile!.fullName,
      action: archived ? "Member archived" : "Member restored",
      entityId: m.id,
      name: m.fullName,
      branchId: m.branchId,
      timestamp: serverTimestamp(),
    });
    try {
      await batch.commit();
      setMessage("Done.");
      setVersion(version + 1);
    } catch {
      setMessage("Not saved. Check the rules.");
    }
  }

  const shown = rows
    .filter((m) => m.archived === archivedView && m.fullName.toLowerCase().includes(search.toLowerCase()) && (branch === "" || m.branchId === Number(branch)))
    .sort((a, b) => a.generationLevel - b.generationLevel || a.fullName.localeCompare(b.fullName));

  return (
    <main className="space-y-4 p-4 lg:p-8">
      <h1 className="text-3xl font-bold">{archivedView ? "Archived Members" : "Family Members"}</h1>
      <div className="flex flex-wrap gap-3">
        <input placeholder="Search by name" aria-label="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded border border-royal bg-white p-3" />
        <select aria-label="Branch" value={branch} onChange={(e) => setBranch(e.target.value)} className="rounded border border-royal bg-white p-3">
          <option value="">All branches</option>
          <option value="0">Founders</option>
          {branches.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
        </select>
        {isSuper && (
          <button onClick={() => setArchivedView(!archivedView)} className={button}>
            {archivedView ? "Show active" : "Show archived"}
          </button>
        )}
      </div>
      <p role="status">{shown.length} found. {message}</p>
      <ul className="space-y-2">
        {shown.slice(0, 100).map((m) => (
          <li key={m.id} className="rounded bg-white p-4 shadow-sm">
            <p className="font-bold">{m.fullName}</p>
            <p>Generation {m.generationLevel}, {branches[m.branchId - 1] ?? "Founders"}, {m.lifeStatus}</p>
            {(m.phone || m.dateOfBirth) && <p>{m.phone} {m.dateOfBirth && `Born ${m.dateOfBirth}`}</p>}
            {editing === m.id ? (
              <EditMember
                member={m}
                lockBranch={rows.some((x) => x.parentId === m.id) || rows.some((x) => x.id === m.parentId && x.branchId > 0)}
                onDone={() => {
                  setEditing("");
                  setVersion(version + 1);
                }}
              />
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {!m.archived && (
                  <>
                    <button onClick={() => setEditing(m.id)} className={button}>Edit</button>
                    <Link to={`/dashboard/add-member?parent=${m.id}`} className={button}>Add Descendant</Link>
                  </>
                )}
                {isSuper && (
                  <button onClick={() => setArchived(m, !m.archived)} className={button}>
                    {m.archived ? "Restore" : "Archive"}
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}