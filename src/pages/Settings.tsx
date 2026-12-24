import { useState } from "react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

async function compress(file: File) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / picture.width);
  const canvas = document.createElement("canvas");
  canvas.width = picture.width * scale;
  canvas.height = picture.height * scale;
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.85, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length < 800000) return url;
  }
  throw new Error("Too large");
}

export default function Settings() {
  const { user, profile } = useAuth();
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");

  if (profile?.role !== "superAdmin") return <p className="p-8">Only the Super Admin can use this page.</p>;

  async function publish(heroImage: string) {
    setMessage("Saving...");
    try {
      await setDoc(doc(db, "settings", "branding"), { heroImage, updatedAt: serverTimestamp(), updatedBy: user!.uid });
      setPreview("");
      setMessage("Published.");
    } catch {
      setMessage("Could not save. Check the Firestore rules.");
    }
  }

  return (
    <main className="max-w-3xl space-y-4 p-4 lg:p-8">
      <h1 className="text-3xl font-bold">Website Settings</h1>
      <label className="block">
        Choose a homepage photo (wide, with the family towards the right)
        <input
          type="file"
          accept="image/*"
          className="mt-2 block"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) compress(file).then(setPreview).catch(() => setMessage("That picture could not be used."));
          }}
        />
      </label>
      {preview && (
        <>
          <img src={preview} alt="Preview" className="w-full" />
          <button onClick={() => publish(preview)} className="rounded bg-navy px-5 py-3 text-white">Publish photo</button>
        </>
      )}
      <button
        onClick={() => window.confirm("Restore the default picture?") && publish("")}
        className="block underline"
      >
        Restore default picture
      </button>
      <p role="status">{message}</p>
    </main>
  );
}