import { Link, useLocation, useNavigate } from "react-router-dom";
import { branches } from "../data/foundation";

export default function ComingSoon() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const branch = pathname.startsWith("/branches/") ? branches[Number(pathname.split("/")[2]) - 1] : undefined;

  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">{branch ?? "This page is not built yet"}</h1>
      <p className="mt-3">It will be added in a later phase.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={() => navigate(-1)} className="rounded-lg border border-royal px-5 py-3 text-royal">Back</button>
        <Link to="/" className="rounded-lg bg-royal px-5 py-3 text-white">Home</Link>
      </div>
    </main>
  );
}