import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export type Profile = {
  fullName: string;
  role: "superAdmin" | "admin" | "viewer";
  status: "active" | "inactive";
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
        (snap) => setState({ user, profile: (snap.data() as Profile) ?? null, loading: false }),
        () => setState({ user, profile: null, loading: false })
      );
    });
    return () => {
      stopProfile();
      stopAuth();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);