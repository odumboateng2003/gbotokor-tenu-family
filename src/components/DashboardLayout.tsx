import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

const items = [
  ["Dashboard", ""],
  ["Family Tree", "tree"],
  ["Family Branches", "branches"],
  ["Family Members", "members"],
  ["Generations", "generations"],
  ["Add Family Member", "add-member"],
  ["Family Relationships", "relationships"],
  ["Activity History", "activity"],
  ["Export Documents", "export"],
  ["My Profile", "profile"],
];

const superItems = [
  ["Administrator Management", "administrators"],
  ["Website Settings", "settings"],
];

export default function DashboardLayout() {
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const links = profile?.role === "superAdmin" ? [...items, ...superItems] : items;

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
          </NavLink>
        ))}
        <button onClick={() => signOut(auth)} className="mt-4 w-full rounded-lg border border-gold px-3 py-2">Log out</button>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}