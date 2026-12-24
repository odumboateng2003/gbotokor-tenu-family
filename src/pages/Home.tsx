import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { branches } from "../data/foundation";

const fallback = "/family.png";
const stats = ["Family members", "Family branches", "Recorded generations", "Living", "Deceased"];
const button = "rounded px-6 py-3 text-center font-semibold";

export default function Home() {
  const [photo, setPhoto] = useState("");

  useEffect(() => {
    getDoc(doc(db, "settings", "branding"))
      .then((snap) => setPhoto(snap.data()?.heroImage || fallback))
      .catch(() => setPhoto(fallback));
  }, []);

  return (
    <main>
      <section className="relative bg-navy text-white lg:flex lg:min-h-[36rem] lg:items-center">
        <div className="relative lg:absolute lg:inset-0">
          {photo && <img src={photo} alt="" className="h-auto w-full lg:h-full lg:object-cover lg:object-[right_25%]" />}
          <div className="absolute inset-0 bg-navy/15 lg:bg-transparent lg:bg-linear-to-r lg:from-navy/95 lg:via-navy/70 lg:to-navy/15" />
          {photo === fallback && <p className="absolute right-2 bottom-2 rounded bg-navy/80 px-2 text-xs">Illustration</p>}
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-4 py-10 lg:py-20">
          <div className="max-w-xl">
            <p className="text-sm font-semibold tracking-widest">OF KODZI, ANLOGA TOVIA CLAN</p>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-white sm:text-5xl">
              Preserving Our Family Heritage Across Generations
            </h1>
            <p className="mt-4 text-lg">A record of our family lineage, from the founding generations to present and future ones.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/tree" className={`${button} bg-gold text-navy`}>Explore Family Tree</Link>
              <Link to="/branches" className={`${button} border border-white text-white`}>Browse Family Branches</Link>
            </div>
          </div>
        </div>
      </section>

<section className="border-t border-gold bg-cream px-4 py-10 text-center text-navy">
  <div className="mx-auto max-w-md font-display font-bold">
    <div className="mx-auto w-fit rounded-lg border-2 border-gold bg-white px-4 py-2">
      Adiabu Gbotokor
    </div>
    <div className="mx-auto h-5 w-0.5 bg-gold" />
    <div className="mx-auto h-5 w-1/2 border-x-2 border-t-2 border-gold" />
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-lg border-2 border-gold bg-white px-3 py-2">Ahelegbe Adiabu</div>
      <div className="rounded-lg border-2 border-gold bg-white px-3 py-2">Senaku Adiabu</div>
    </div>
  </div>
</section>

      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-10 text-center md:grid-cols-5">
        {stats.map((label) => (
          <div key={label} className="border border-gold/40 bg-white p-4">
            <p className="font-display text-3xl font-bold text-navy">—</p>
            <p>{label}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <h2 className="text-3xl font-bold text-navy">Family branches</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((name, i) => (
            <li key={name} className="rounded border border-gold/40 bg-white p-5 shadow-sm">
              <p>Branch {i + 1}</p>
              <h3 className="text-xl font-bold text-navy">{name}</h3>
              <Link to={`/branches/${i + 1}`} className="inline-block py-2 font-semibold underline">View Branch</Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-12">
        <h2 className="text-3xl font-bold text-navy">Family heritage</h2>
        <p className="mt-3">The family history has not been added yet.</p>
      </section>
    </main>
  );
}