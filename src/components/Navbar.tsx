import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { BookOpen, Contact, FileText, House, LayoutDashboard, Lock, Menu, Network, Users, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

const links = [
  { label: "Home", path: "/", Icon: House },
  { label: "Family Tree", path: "/tree", Icon: Network },
  { label: "Family Branches", path: "/branches", Icon: Users },
  { label: "Family Directory", path: "/directory", Icon: Contact },
  { label: "Family History", path: "/history", Icon: BookOpen },
  { label: "Documents", path: "/documents", Icon: FileText },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { profile } = useAuth();
  const all = [
    ...links,
    profile
      ? { label: "Dashboard", path: "/dashboard", Icon: LayoutDashboard }
      : { label: "Admin Login", path: "/login", Icon: Lock },
  ];

  return (
    <header className="border-b-4 border-gold bg-navy text-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3">
          <Logo size="h-14 w-14" />
          <span className="font-display leading-tight">
            <span className="block text-lg font-bold">GBOTOKOR TENU</span>
            <span className="block text-sm text-gold">Family Generation Foundation</span>
          </span>
        </Link>
        <button aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="p-2 xl:hidden">
          {open ? <X /> : <Menu />}
        </button>
        <ul className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 xl:flex xl:w-auto xl:flex-row`}>
          {all.map(({ label, path, Icon }) => (
            <li key={path}>
              <NavLink
                to={path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-gold text-navy" : "hover:bg-white/10"}`
                }
              >
                <Icon size={18} /> {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}