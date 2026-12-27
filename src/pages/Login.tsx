import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { FirebaseError } from "firebase/app";
import { sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
import Logo from "../components/Logo";

const input = "mt-1 w-full rounded-lg border border-royal bg-white p-3";

export default function Login() {
  const { user, profile, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run(action: () => Promise<unknown>, success = "") {
    setBusy(true);
    setMessage("");
    try {
      await action();
      setMessage(success);
    } catch (error) {
      const code = error instanceof FirebaseError ? error.code : "";
      setMessage(
        code === "auth/invalid-credential" ? "Wrong email or password."
        : code === "auth/too-many-requests" ? "Too many attempts. Try again later."
        : code === "auth/network-request-failed" ? "Check your internet connection."
        : "Something went wrong. Check the email and try again."
      );
    }
    setBusy(false);
  }

  if (loading) return <p className="p-10 text-center">Loading...</p>;
  if (profile?.status === "active") return <Navigate to="/dashboard" replace />;

  if (user)
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <p>This account has not been approved or has been deactivated.</p>
        <button onClick={() => signOut(auth)} className="mt-4 rounded-lg bg-royal px-5 py-3 text-white">Sign out</button>
      </main>
    );

  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 items-stretch px-4 py-10 text-lg lg:grid-cols-2">
      <div className="hidden flex-col items-center justify-center rounded-l-2xl bg-navy p-10 text-center text-white lg:flex">
        <img src="/brand/emblem.svg" alt="" className="w-72" />
        <p className="mt-6 font-display text-3xl">Preserving our family heritage</p>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-12 lg:rounded-l-none">
        <Logo size="mx-auto h-24 w-24 lg:hidden" />
        <h1 className="text-3xl font-bold">Admin Login</h1>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => signInWithEmailAndPassword(auth, email, password));
          }}
        >
          <label className="block">
            Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="off" />
          </label>
          <PasswordInput label="Password" value={password} onChange={setPassword} />
          <button disabled={busy} className="w-full rounded-lg bg-royal p-3 font-semibold text-white disabled:opacity-60">
            {busy ? "Please wait..." : "Log in"}
          </button>
                </form>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            disabled={busy}
            onClick={() =>
              email
                ? run(() => sendPasswordResetEmail(auth, email), "If that account exists, a reset link has been sent.")
                : setMessage("Type your email first.")
            }
            className="rounded-lg bg-gold p-3 font-semibold text-navy disabled:opacity-60"
          >
            Forgot password?
          </button>
          <Link to="/" className="rounded-lg bg-forest p-3 text-center font-semibold text-white">
            Back to Home
          </Link>
        </div>
        <p role="status" className="mt-3">{message}</p>
      </div>
    </main>
  );
}