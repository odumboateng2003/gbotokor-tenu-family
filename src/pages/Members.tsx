import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { db } from "../lib/firebase";
import { branches } from "../data/foundation";
import EditMember from "../components/EditMember";
import { Link } from "react-router-dom";

export default function Members() {
  const [rows, setRows] = useState<DocumentData[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("");
  const [editing, setEditing] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([getDocs(collection(db, "familyMembers")), getDocs(collection(db, "memberPrivate"))])
      .then(([members, secret]) => {
        const extra = new Map(secret.docs.map((d) => [d.id, d.data()]));
        setRows(members.docs.map((d) => ({ ...d.data(), ...extra.get(d.id), id: d.id })));
      })
            .catch(() => setError(true));
  }, [version]);

  if (error) return <p className="p-8">Could not load members.</p>;
  if (!rows) return <p className="p-8">Loading...</p>;

  const shown = rows
    .filter((m) => m.fullName.toLowerCase().includes(search.toLowerCase()) && (branch === "" || m.branchId === Number(branch)))
    .sort((a, b) => a.generationLevel - b.generationLevel || a.fullName.localeCompare(b.fullName));

  return (
    <main className="space-y-4 p-4 lg:p-8">
      <h1 className="text-3xl font-bold">Family Members</h1>
      <div className="flex flex-wrap gap-3">
        <input placeholder="Search by name" aria-label="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded border border-royal bg-white p-3" />
        <select aria-label="Branch" value={branch} onChange={(e) => setBranch(e.target.value)} className="rounded border border-royal bg-white p-3">
          <option value="">All branches</option>
          <option value="0">Founders</option>
          {branches.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
        </select>
      </div>
      <p>{shown.length} found</p>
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
  <button onClick={() => setEditing(m.id)} className="mt-1 font-semibold underline">Edit</button>
)}
<Link to={`/dashboard/add-member?parent=${m.id}`} className="ml-4 font-semibold underline">Add Descendant</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}