import { Link } from "react-router-dom";
import { branches } from "../data/foundation";

const stats = ["Family members", "Family branches", "Recorded generations", "Living", "Deceased"];
const button = "rounded-lg px-5 py-3 font-semibold";
const node = "rounded-lg border-2 border-gold bg-white px-3 py-2 font-display font-bold text-navy";

export default function Home() {
  return (
    <main>
      <section className="bg-royal px-4 py-14 text-center text-white">
        <p className="text-lg">Of Kodzi, Anloga Tovia Clan</p>
        <h1 className="mx-auto mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">
          Preserving Our Family Heritage Across Generations
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg">
          A record of our family lineage, from the founding generations to present and future ones.
        </p>

        <div className="mx-auto mt-8 max-w-md">
          <div className={`${node} mx-auto w-fit`}>Adiabu Gbotokor</div>
          <div className="mx-auto h-5 w-0.5 bg-gold" />
          <div className="mx-auto h-5 w-1/2 border-x-2 border-t-2 border-gold" />
          <div className="grid grid-cols-2 gap-3">
            <div className={node}>Ahelegbe Adiabu</div>
            <div className={node}>Senaku Adiabu</div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/tree" className={`${button} bg-gold text-navy`}>Explore Family Tree</Link>
          <Link to="/branches" className={`${button} bg-white text-royal`}>Browse Family Branches</Link>
          <Link to="/login" className={`${button} border border-white`}>Admin Login</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 py-10 text-center md:grid-cols-5">
        {stats.map((label) => (
          <div key={label} className="border-t-4 border-gold bg-white p-4">
            <p className="font-display text-3xl font-bold text-royal">—</p>
            <p>{label}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <h2 className="text-3xl font-bold">Family branches</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((name, i) => (
            <li key={name} className="rounded-xl border-l-4 border-royal bg-white p-5 shadow-sm">
              <p>Branch {i + 1}</p>
              <h3 className="text-xl font-bold">{name}</h3>
              <p>Members: not yet recorded</p>
              <Link to={`/branches/${i + 1}`} className="mt-2 inline-block py-2 font-semibold text-royal underline">
                View Branch
              </Link>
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