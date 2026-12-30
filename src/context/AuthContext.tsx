import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import type { User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export type Profile = {
  fullName: string;
  role: "superAdmin" | "admin" | "viewer";
  status: "active" | "inactive";
  owner?: boolean;
};

type AuthState = { user: User | null; profile: Profile | null; loading: boolean };

const AuthContext = createContext<AuthState>({ user: null, profile: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, profile: null, loading: true });

  useEffect(() => {
    let stopProfile = () => {};
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopProfile();
      if (!user) {
        setState({ user: null, profile: null, loading: false });
        return;
      }
      setState({ user, profile: null, loading: true });
      stopProfile = onSnapshot(
        doc(db, "users", user.uid),
        (snap) => {
  const data = snap.data();
  const suspended = data?.suspendedUntil && data.suspendedUntil.toMillis() > Date.now();
  setState({ user, profile: data ? ({ ...data, status: suspended ? "inactive" : data.status } as Profile) : null, loading: false });
},
        () => setState({ user, profile: null, loading: false })
      );
    });
    return () => {
      stopProfile();
      stopAuth();
    };
  }, []);

useEffect(() => {
  if (!state.user) return;
  let timer = 0;
  const restart = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => signOut(auth), 10 * 60 * 1000);
  };
  const events = ["click", "keydown", "mousemove", "touchstart", "scroll"];
  events.forEach((e) => window.addEventListener(e, restart));
  restart();
  return () => {
    clearTimeout(timer);
    events.forEach((e) => window.removeEventListener(e, restart));
  };
}, [state.user]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);