import { useEffect } from "react";
import { signOut } from "firebase/auth";
import { doc, serverTimestamp, Timestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { useAuth } from "../context/AuthContext";

export function usePresence() {
  const { user, profile } = useAuth();
  const active = profile?.status === "active";
  useEffect(() => {
    if (!user || !active) return;
    const beat = () =>
      updateDoc(doc(db, "users", user.uid), {
        online: true,
        lastSeen: serverTimestamp(),
        lastLogin: Timestamp.fromDate(new Date(user.metadata.lastSignInTime!)),
      }).catch(() => {});
    beat();
    const timer = setInterval(beat, 120000);
    return () => clearInterval(timer);
  }, [user, active]);
}

export async function logout() {
  if (auth.currentUser)
    await updateDoc(doc(db, "users", auth.currentUser.uid), { online: false, lastSeen: serverTimestamp() }).catch(() => {});
  await signOut(auth);
}