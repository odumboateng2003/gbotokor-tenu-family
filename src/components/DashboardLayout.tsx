import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import { logout } from "../lib/presence";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { db } from "../lib/firebase";

const items = [
  ["Dashboard", ""],
  ["Family Tree", "tree"],
  ["Family Branches", "branches"],
  ["Family Members", "members"],
  ["Generations", "generations"],
  ["Add Family Member", "add-member"],
  ["Family Relationships", "relationships"],
  ["Export Documents", "export"],
  ["My Profile", "profile"],
  ["Help and Guide", "help"],
];

const superItems = [
  ["Administrator Management", "administrators"],
  ["Website Settings", "settings"],
  ["Notifications", "activity"],
];

export default function DashboardLayout() {
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const links = profile?.role === "superAdmin" ? [...items, ...superItems] : items;
const { user } = useAuth();
const isSuper = profile?.role === "superAdmin";
const [logs, setLogs] = useState<DocumentData[]>([]);
const [seen, setSeen] = useState(() => Number(localStorage.getItem("seenAt")) || 0);

useEffect(() => {
  if (!isSuper) return;
  return onSnapshot(query(collection(db, "activityLogs"), orderBy("timestamp", "desc"), limit(50)), (s) =>
    setLogs(s.docs.map((d) => ({ ...d.data(), id: d.id })))
  );
}, [isSuper]);

const unread = logs.filter((l) => l.userId !== user?.uid && (l.timestamp?.toMillis() ?? 0) > seen).length;
const markSeen = () => {
  localStorage.setItem("seenAt", String(Date.now()));
  setSeen(Date.now());
};

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <button onClick={() => setOpen(true)} className="m-3 self-start rounded-lg border border-royal px-4 py-2 font-semibold text-royal lg:hidden">
        Admin menu
      </button>
      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-10 bg-black/50 lg:hidden" />}
      <aside className={`${open ? "block" : "hidden"} fixed inset-y-0 left-0 z-20 w-64 shrink-0 overflow-y-auto bg-navy p-4 text-white lg:static lg:block`}>
        <button onClick={() => setOpen(false)} className="mb-3 underline lg:hidden">Close menu</button>
        <Logo size="mx-auto mb-4 h-20 w-20" />
        {links.map(([label, path]) => (
          <NavLink
            key={label}
            end
            to={path ? `/dashboard/${path}` : "/dashboard"}
            onClick={() => setOpen(false)}
            className={({ isActive }) => `block rounded-lg px-3 py-2 ${isActive ? "bg-royal" : "hover:bg-white/10"}`}
          >
            {label}
{path === "activity" && unread > 0 && (
  <span className="ml-2 rounded-full bg-red-600 px-2 text-xs">{unread}</span>
)}
          </NavLink>
        ))}
        <button onClick={logout}className="mt-4 w-full rounded-lg border border-gold px-3 py-2">Log out</button>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet context={{ logs, markSeen }} />
      </div>
    </div>
  );
}