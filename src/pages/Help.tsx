import { useState } from "react";

const topics = [
  ["Logging in", "Open Admin Login and enter your email and password. Use Forgot password to get a reset link. You are logged out after 10 idle minutes."],
  ["Adding a person", "Open Add Family Member, type the name, choose the parent and branch, then Save. Search Family Members first so nobody is added twice."],
  ["Adding a child", "In Family Members, click Add Descendant under the parent. The child is placed one generation below."],
  ["Correcting details", "Click Edit under the person, change the details and save."],
  ["Removing a mistake", "Only the Super Admin can archive or restore a record. Tell them which record is wrong."],
  ["Privacy", "Ask permission before recording a phone number or date of birth. Ask a parent for a child. Do not share your password."],
  ["Finishing", "Click Log out, especially on a shared computer or phone."],
];


export default function Help() {
const [search, setSearch] = useState("");
  return (
    <main className="max-w-3xl space-y-3 p-4 lg:p-8">
      <h1 className="text-3xl font-bold">Help and Guide</h1>
      <input type="search" aria-label="Search help" placeholder="Search help" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-royal bg-white p-3" />
      {topics.filter((t) => t.join(" ").toLowerCase().includes(search.toLowerCase())).map(([title, text]) => (
        <details key={title} className="rounded bg-white p-4 shadow-sm">
          <summary className="cursor-pointer font-bold">{title}</summary>
          <p className="mt-2">{text}</p>
        </details>
      ))}
    </main>
  );
}