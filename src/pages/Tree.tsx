import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { Controls, ReactFlow, ReactFlowProvider, useReactFlow } from "@xyflow/react";
import type { Edge, Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { db } from "../lib/firebase";

function TreeView({ people }: { people: DocumentData[] }) {
  const flow = useReactFlow();
  const box = useRef<HTMLDivElement>(null);
  const kids = (id: string) => people.filter((p) => p.parentId === id);
  const [closed, setClosed] = useState(() => new Set(people.filter((p) => p.generationLevel >= 3).map((p) => p.id)));
  const [selected, setSelected] = useState("");
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState("");

  const path = new Set<string>();
  for (let p = people.find((x) => x.id === selected); p; p = people.find((x) => x.id === p!.parentId)) path.add(p.id);

  const nodes: Node[] = [];
  const edges: Edge[] = [];
  let column = 0;
  function place(p: DocumentData): number {
    const children = kids(p.id);
    const xs = closed.has(p.id) ? [] : children.map((c) => place(c));
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : column++ * 210;
    nodes.push({
      id: p.id,
      position: { x, y: (p.generationLevel - 1) * 130 },
      data: { label: `${p.fullName}${children.length && closed.has(p.id) ? ` (+${children.length})` : ""}` },
      style: { width: 180, border: `${path.has(p.id) ? 4 : 2}px solid ${path.has(p.id) ? "#b38b36" : "#102a43"}`, borderRadius: 10 },
    });
    if (p.parentId) edges.push({ id: p.id, source: p.parentId, target: p.id, type: "smoothstep" });
    return x;
  }
  people.filter((p) => !p.parentId).forEach(place);

  useEffect(() => {
    const node = nodes.find((n) => n.id === target);
    if (!node) return;
    flow.setCenter(node.position.x + 90, node.position.y + 30, { zoom: 1, duration: 500 });
    setTarget("");
  }, [target]);

  function locate(id: string) {
    const open = new Set(closed);
    for (let p = people.find((x) => x.id === id); p; p = people.find((x) => x.id === p!.parentId))
      if (p.id !== id) open.delete(p.id);
    setClosed(open);
    setSelected(id);
    setSearch("");
    setTarget(id);
  }

  function toggle(id: string) {
    const next = new Set(closed);
    if (!next.delete(id)) next.add(id);
    setClosed(next);
    setSelected(id);
  }

  const person = people.find((p) => p.id === selected);

  return (
    <main className="space-y-3 p-4">
      <h1 className="text-3xl font-bold">Family Tree</h1>
      <input type="search" aria-label="Search the tree" placeholder="Search for a person" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-royal bg-white p-3" />
      {search && people.filter((p) => p.fullName.toLowerCase().includes(search.toLowerCase())).slice(0, 6).map((p) => (
        <button key={p.id} onClick={() => locate(p.id)} className="mr-2 rounded-lg border border-royal bg-white px-3 py-2">{p.fullName}</button>
      ))}
      {person && (
        <p>
          <strong>{person.fullName}</strong>, Generation {person.generationLevel}.{" "}
          <Link to={`/dashboard/add-member?parent=${person.id}`} className="underline">Add Descendant</Link>
        </p>
      )}
      <button onClick={() => box.current?.requestFullscreen?.()} className="underline">Full screen</button>
      <div ref={box} className="h-[70vh] rounded-xl border border-gold bg-white">
        <ReactFlow nodes={nodes} edges={edges} fitView minZoom={0.1} nodesDraggable={false} nodesConnectable={false} onNodeClick={(_, n) => toggle(n.id)}>
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </main>
  );
}

export default function Tree() {
  const [people, setPeople] = useState<DocumentData[] | null>(null);
  useEffect(() => {
    getDocs(collection(db, "familyMembers")).then((s) =>
      setPeople(
        s.docs
          .map((d): DocumentData => ({ ...d.data(), id: d.id }))
          .filter((p) => !p.archived)
          .sort((a, b) => a.createdAt?.seconds - b.createdAt?.seconds)
      )
    );
  }, []);

  if (!people) return <p className="p-8">Loading...</p>;
  return (
    <ReactFlowProvider>
      <TreeView people={people} />
    </ReactFlowProvider>
  );
}