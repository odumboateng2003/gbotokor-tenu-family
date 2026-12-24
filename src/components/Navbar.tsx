import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

const links = [
  ["Home", "/"],
  ["Family Tree", "/tree"],
  ["Family Branches", "/branches"],
  ["Family Directory", "/directory"],
  ["Family History", "/history"],
  ["Documents", "/documents"],
  ["Admin Login", "/login"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { profile } = useAuth();

  return (
    <header className="border-b-4 border-gold bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Logo />
          <span className="font-display font-bold leading-tight">
            Gbotokor Tenu
            <span className="block text-sm text-royal">Family Generation Foundation</span>
          </span>
        </Link>
        <button
          className="rounded-lg border border-royal px-4 py-2 font-semibold text-royal lg:hidden"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <ul className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 lg:flex lg:w-auto lg:flex-row`}>
          {links.map(([label, path]) => {
            const loggedIn = path === "/login" && profile;
            return (
              <li key={path}>
                <NavLink
                  to={loggedIn ? "/dashboard" : path}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 ${isActive ? "bg-royal text-white" : "hover:bg-cream"}`
                  }
                >
                  {loggedIn ? "Dashboard" : label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}