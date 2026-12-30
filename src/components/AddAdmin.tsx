import { useState } from "react";
import { FirebaseError, deleteApp, initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, deleteUser, inMemoryPersistence, initializeAuth, sendPasswordResetEmail } from "firebase/auth";
import { collection, doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

const input = "rounded-lg border border-royal bg-white p-3";

export default function AddAdmin() {
  const { user, profile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function add() {
    setBusy(true);
    setMessage("");
    // A second connection, so creating the account does not sign you out.
    const app = initializeApp(auth.app.options, "admin-creator");
    try {
      const second = initializeAuth(app, { persistence: inMemoryPersistence });
      const created = await createUserWithEmailAndPassword(second, email.trim(), `Aa1!${crypto.randomUUID()}`);
      const batch = writeBatch(db);
      batch.set(doc(db, "users", created.user.uid), { fullName: fullName.trim(), email: created.user.email, role: "admin", status: "active" });
      batch.set(doc(collection(db, "activityLogs")), {
        userId: user!.uid,
        userName: profile!.fullName,
        action: "Admin added",
        entityId: created.user.uid,
        name: fullName.trim(),
        timestamp: serverTimestamp(),
      });
      try {
        await batch.commit();
      } catch (error) {
        await deleteUser(created.user);
        throw error;
      }
      await sendPasswordResetEmail(auth, created.user.email!);
      setMessage("Admin added. Ask them to check their email, including spam.");
      setFullName("");
      setEmail("");
    } catch (error) {
      setMessage(
        error instanceof FirebaseError && error.code === "auth/email-already-in-use"
          ? "That email already has a login. Remove it in Firebase Authentication first."
          : "Something went wrong. Check the email and your rules."
      );
    }
    await deleteApp(app);
    setBusy(false);
  }

  return (
    <form
      className="grid gap-3 rounded-xl bg-white p-5 shadow-sm md:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        add();
      }}
    >
      <input required aria-label="Full name" placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} className={input} />
      <input required type="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      <button disabled={busy} className="rounded-lg bg-navy p-3 font-semibold text-white disabled:opacity-60">
        {busy ? "Adding..." : "Add Admin"}
      </button>
      <p role="status" className="md:col-span-3">{message}</p>
    </form>
  );
}