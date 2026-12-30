import { useState } from "react";

const topics = [
  ["Logging in", "1. Click Admin Login. 2. Type your email and password; the eye shows the password. 3. Click Log in. You are logged out after 10 idle minutes."],
  ["Forgot or new password", "Type your email on the login page and click Forgot password. Open the email (check spam), set a new password, then return and log in."],
  ["Finding a person", "Click Family Members. Type part of the name in the search box, or choose a branch."],
  ["Adding a person", "1. Search first so nobody is added twice. 2. Click Add Family Member. 3. Type the full name. 4. Choose the parent. 5. Check the branch. 6. Click Save member."],
  ["Adding a child", "Find the parent in Family Members and click Add Descendant. The parent is filled in for you."],
  ["Correcting details", "Click Edit on the person's card, change the details, then click Save changes."],
  ["Life status", "Choose Living or Deceased only if you know. Otherwise leave Unknown."],
  ["Using the family tree", "Click Family Tree. Drag to move and pinch or scroll to zoom. Tap a person to open or close their children. Use search to find someone."],
  ["Removing a mistake", "You cannot delete records. Tell the Super Admin which person is wrong."],
  ["Privacy", "Ask before recording a phone number or date of birth, and ask a parent for a child. Never share your password."],
  ["If something fails", "Check your internet, refresh the page and try again. If it still fails, send the Super Admin a screenshot."],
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