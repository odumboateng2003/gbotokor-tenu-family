import { Link } from "react-router-dom";
import { ArrowRight, Lock, TreeDeciduous, Users } from "lucide-react";
import { branches } from "../data/foundation";

// To use a real family photo, put it in public and write "/family.jpg" here.
const photo = "/family.png";

const stats = ["Family members", "Family branches", "Recorded generations", "Living", "Deceased"];
const button = "flex items-center gap-2 rounded-lg border-2 border-gold px-5 py-3 font-semibold";
const node = "rounded-lg border-2 border-gold bg-white px-3 py-2 font-display font-bold text-navy";

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pt-10 pb-20 lg:grid-cols-2">
          <div>
            <p className="font-semibold text-forest">Of Kodzi, Anloga Tovia Clan</p>
            <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Preserving Our Family Heritage Across Generations</h1>
            <div className="my-4 h-1 w-24 bg-gold" />
            <p className="max-w-md text-lg">A record of our family lineage, from the founding generations to present and future ones.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/tree" className={`${button} bg-navy text-white`}><TreeDeciduous size={18} /> Explore Family Tree <ArrowRight size={18} /></Link>
              <Link to="/branches" className={`${button} bg-white`}><Users size={18} /> Browse Family Branches</Link>
              <Link to="/login" className={`${button} bg-navy text-white`}><Lock size={18} /> Admin Login</Link>
            </div>
          </div>
          {photo ? (
        <figure>
  <img src={photo} alt="Illustration of a family" className="w-full rounded-2xl border-4 border-gold" />
  <figcaption className="mt-1 text-right text-sm">Illustration</figcaption>
</figure>
          ) : (
            <img src="/brand/logo-transparent.svg" alt="" className="mx-auto w-64 lg:w-96" />
          )}
        </div>
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute bottom-0 h-12 w-full" aria-hidden="true">
          <path d="M0 20C300 70 800 60 1200 0V60H0Z" fill="#102a43" />
          <path d="M0 20C300 70 800 60 1200 0" fill="none" stroke="#b38b36" strokeWidth="5" />
        </svg>
      </section>

      <section className="bg-navy px-4 py-10 text-center">
        <div className="mx-auto max-w-md">
          <div className={`${node} mx-auto w-fit`}>Adiabu Gbotokor</div>
          <div className="mx-auto h-5 w-0.5 bg-gold" />
          <div className="mx-auto h-5 w-1/2 border-x-2 border-t-2 border-gold" />
          <div className="grid grid-cols-2 gap-3">
            <div className={node}>Ahelegbe Adiabu</div>
            <div className={node}>Senaku Adiabu</div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 py-10 text-center md:grid-cols-5">
        {stats.map((label) => (
          <div key={label} className="border-t-4 border-gold bg-white p-4">
            <p className="font-display text-3xl font-bold">—</p>
            <p>{label}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <h2 className="text-3xl font-bold">Family branches</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((name, i) => (
            <li key={name} className="rounded-xl border-l-4 border-gold bg-white p-5 shadow-sm">
              <p>Branch {i + 1}</p>
              <h3 className="text-xl font-bold">{name}</h3>
              <Link to={`/branches/${i + 1}`} className="mt-2 inline-block py-2 font-semibold underline">View Branch</Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-12">
        <h2 className="text-3xl font-bold">Family heritage</h2>
        <p className="mt-3">The family history has not been added yet.</p>
      </section>
    </main>
  );
}