"use client";

import { useEffect, useState } from "react";

export default function HeadToHeadPage() {
  const [players, setPlayers] = useState<string[]>([]);
  const [playerA, setPlayerA] = useState("");
  const [playerB, setPlayerB] = useState("");
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    async function fetchPlayers() {
      const res = await fetch("/api/players");
      const data = await res.json();
      setPlayers(data);

      if (data.length > 1) {
        setPlayerA(data[0]);
        setPlayerB(data[1]);
      }
    }

    fetchPlayers();
  }, []);

  async function handleLoad() {
    const res = await fetch(
      `/api/head-to-head?a=${encodeURIComponent(playerA)}&b=${encodeURIComponent(playerB)}`
    );
    const result = await res.json();
    setData(result);
  }

const h2hStats = data
  ? data.matchList.reduce(
      (acc: any, m: any) => {
        if (m.aWins === m.bWins) {
          acc.draws++;
        } else if (m.aWins > m.bWins) {
          acc.aWins++;
        } else if (m.bWins > m.aWins) {
          acc.bWins++;
        }
        return acc;
      },
      { aWins: 0, bWins: 0, draws: 0 }
    )
  : null;

  return (
    <main className="min-h-screen p-10 max-w-xl">
      <h1 className="text-3xl font-bold mb-6">Head-to-Head</h1>

      <div className="space-y-4 mb-6">
        <div>
          <div className="mb-1 font-medium">Játékos A</div>
          <select
            className="border p-2 rounded w-full"
            value={playerA}
            onChange={(e) => setPlayerA(e.target.value)}
          >
            {players.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1 font-medium">Játékos B</div>
          <select
            className="border p-2 rounded w-full"
            value={playerB}
            onChange={(e) => setPlayerB(e.target.value)}
          >
            {players.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        className="px-4 py-2 bg-black text-white rounded"
        onClick={handleLoad}
      >
        Betöltés
      </button>

{data && (
  <>
    <div className="border rounded p-4 mt-6 bg-gray-50">
      <div><strong>Játékos A:</strong> {data.playerA}</div>
      <div><strong>Játékos B:</strong> {data.playerB}</div>
      <div><strong>Összes meccs:</strong> {data.matchList.length}</div>
      <div>
  <strong>{data.playerA} győzelem:</strong>{" "}
  {h2hStats.aWins} ({((h2hStats.aWins / data.matchList.length) * 100).toFixed(1)}%)
</div>
<div>
  <strong>{data.playerB} győzelem:</strong>{" "}
  {h2hStats.bWins} ({((h2hStats.bWins / data.matchList.length) * 100).toFixed(1)}%)
</div>
<div>
  <strong>Döntetlen:</strong>{" "}
  {h2hStats.draws} ({((h2hStats.draws / data.matchList.length) * 100).toFixed(1)}%)
</div>
    </div>
  </>
)}

{data && (
  <div className="border rounded p-4 mt-6 bg-gray-50 max-w-4xl">
    <div className="font-semibold mb-4">Meccsek</div>

    <table className="border-collapse border w-full text-sm">
      <thead>
        <tr className="bg-gray-200">
          <th className="border p-2">ID</th>
          <th className="border p-2">Dátum</th>
          <th className="border p-2">Forduló</th>
          <th className="border p-2">Eredmény</th>
          <th className="border p-2">Boosterek</th>
        </tr>
      </thead>

      <tbody>
        {data.matchList.map((m: any, i: number) => (
          <tr key={i}>
            <td className="border p-2">{m.id}</td>
            <td className="border p-2">
              {new Date(m.date).toISOString().slice(0, 10).replaceAll("-", ".")}
            </td>
            <td className="border p-2 text-center">{m.round}</td>
            <td className="border p-2 text-center">{m.score}</td>
            <td className="border p-2 text-center">{m.boosters}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

    </main>
  );
}