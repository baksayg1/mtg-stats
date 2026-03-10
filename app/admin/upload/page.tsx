"use client";

import { useState } from "react";

export default function AdminUploadPage() {
  const [matches, setMatches] = useState<File | null>(null);
  const [results, setResults] = useState<File | null>(null);
  const [events, setEvents] = useState<File | null>(null);

  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload() {
    setError(null);
    setResult(null);

    if (!matches || !results || !events) {
      setError("Válaszd ki mindhárom fájlt: matches + results + event.");
      return;
    }

    const fd = new FormData();
    fd.append("matches", matches);
    fd.append("results", results);
    fd.append("events", events);

    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();

    if (!res.ok) setError(json?.error ?? "Hiba");
    else setResult(json);
  }

  return (
    <main className="min-h-screen p-10 max-w-xl">
      <h1 className="text-3xl font-bold mb-6">Admin · Feltöltés teszt</h1>

      <div className="space-y-4">

        <label className="block">
          <div className="mb-1 font-medium">matches.csv</div>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setMatches(e.target.files?.[0] ?? null)}
          />
        </label>

        <label className="block">
          <div className="mb-1 font-medium">results.csv</div>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setResults(e.target.files?.[0] ?? null)}
          />
        </label>

        <label className="block">
          <div className="mb-1 font-medium">event.csv</div>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setEvents(e.target.files?.[0] ?? null)}
          />
        </label>

        <button
          className="px-4 py-2 bg-black text-white rounded"
          onClick={upload}
        >
          Feltöltés
        </button>

        {error && <div className="text-red-600">{error}</div>}

        {result && (
          <pre className="border p-3 rounded bg-gray-50 text-xs overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </main>
  );
}