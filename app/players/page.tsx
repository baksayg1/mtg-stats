"use client";

import { useEffect, useState } from "react";

export default function PlayersPage() {
const [players, setPlayers] = useState<string[]>([]);
const [selected, setSelected] = useState("");
const [stats, setStats] = useState<any>(null);

useEffect(() => {
  async function fetchPlayers() {
    const res = await fetch("/api/players");
    const data = await res.json();
    setPlayers(data);

    if (data.length > 0) {
      setSelected(data[0]);
    }
  }

  fetchPlayers();
}, []);

  useEffect(() => {
    if (!selected) return;
    async function fetchStats() {
      const res = await fetch(`/api/player-stats?player=${encodeURIComponent(selected)}`);
      const data = await res.json();
      setStats(data);
    }

    fetchStats();
  }, [selected]);

  const getPlacementCount = (placements: any[], rank: number) => {
  const item = placements.find((p) => p.rank === rank);
  return item?._count?.rank ?? 0;
};

const placementRows = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <main className="min-h-screen p-10">
      <h1 className="text-3xl font-bold mb-6">Játékos statisztika</h1>

      <label className="block mb-6">
        <div className="mb-2 font-medium">Válassz játékost:</div>
        <select
          className="border p-2 rounded"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          {players.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>

<div className="border rounded p-4 max-w-xl mb-6 bg-gray-50">
  <div className="font-semibold mb-2">Kiválasztott játékos</div>
  <div>{selected}</div>
</div>

{stats && (
  <div className="border rounded p-4 max-w-xl bg-gray-50">
    <div className="font-semibold mb-4">1. blokk – Alap statisztikák</div>

    <table className="border-collapse border w-full text-sm">
      <thead>
        <tr className="bg-gray-200">
          <th className="border p-2 text-left"></th>
          <th className="border p-2 text-center">Összes</th>
          <th className="border p-2 text-center">LOL8</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="border p-2 font-medium">Versenyek száma</td>
          <td className="border p-2 text-center">{stats.overall.events}</td>
          <td className="border p-2 text-center">{stats.lol8.events}</td>
        </tr>
        <tr>
          <td className="border p-2 font-medium">Átlag helyezés</td>
          <td className="border p-2 text-center">
            {stats.overall.avgRank !== null && stats.overall.avgRank !== undefined
              ? stats.overall.avgRank.toFixed(2)
              : "-"}
          </td>
          <td className="border p-2 text-center">
            {stats.lol8.avgRank !== null && stats.lol8.avgRank !== undefined
              ? stats.lol8.avgRank.toFixed(2)
              : "-"}
          </td>
        </tr>
        <tr>
          <td className="border p-2 font-medium">Meccsek száma</td>
          <td className="border p-2 text-center">{stats.overall.matches}</td>
          <td className="border p-2 text-center">{stats.lol8.matches}</td>
        </tr>
        <tr>
          <td className="border p-2 font-medium">Match W/L/D</td>
          <td className="border p-2 text-center">
            {stats.overall.wins} / {stats.overall.losses} / {stats.overall.draws}
          </td>
          <td className="border p-2 text-center">
            {stats.lol8.wins} / {stats.lol8.losses} / {stats.lol8.draws}
          </td>
        </tr>
        <tr>
          <td className="border p-2 font-medium">Match win %</td>
          <td className="border p-2 text-center">
            {stats.overall.matchWinRate !== null && stats.overall.matchWinRate !== undefined
              ? (stats.overall.matchWinRate * 100).toFixed(2) + "%"
              : "-"}
          </td>
          <td className="border p-2 text-center">
            {stats.lol8.matchWinRate !== null && stats.lol8.matchWinRate !== undefined
              ? (stats.lol8.matchWinRate * 100).toFixed(2) + "%"
              : "-"}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
)}

{stats && (
  <div className="border rounded p-4 max-w-xl bg-gray-50 mt-6">
    <div className="font-semibold mb-4">2. blokk – Helyezések</div>

    <table className="border-collapse border w-full text-sm">
      <thead>
        <tr className="bg-gray-200">
          <th className="border p-2 text-left">Helyezés</th>
          <th className="border p-2 text-center">Összes</th>
          <th className="border p-2 text-center">LOL8</th>
        </tr>
      </thead>
      <tbody>
        {placementRows.map((rank) => (
          <tr key={rank}>
            <td className="border p-2 font-medium">{rank}. hely</td>
            <td className="border p-2 text-center">
              {(() => {
              const count = getPlacementCount(stats.placements, rank);
              const total = stats.overall.events;
              const pct = total ? ((count / total) * 100).toFixed(1) : "0";
              return `${count} (${pct}%)`;
            })()}
            </td>
            <td className="border p-2 text-center">
              {(() => {
              const count = getPlacementCount(stats.lol8Placements, rank);
              const total = stats.lol8.events;
              const pct = total ? ((count / total) * 100).toFixed(1) : "0";
              return `${count} (${pct}%)`;
            })()}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

{stats && (
  <div className="border rounded p-4 max-w-xl bg-gray-50 mt-6">
    <div className="font-semibold mb-4">3. blokk – Meccsek</div>

    <table className="border-collapse border w-full text-sm">
      <thead>
        <tr className="bg-gray-200">
          <th className="border p-2">Dátum</th>
          <th className="border p-2">Forduló</th>
          <th className="border p-2">Ellenfél</th>
          <th className="border p-2">Eredmény</th>
          <th className="border p-2">Helyezés</th>
          <th className="border p-2">Boosterek</th>
        </tr>
      </thead>

      <tbody>
        {stats.matchList.map((m: any, i: number) => (
          <tr key={i}>
            <td className="border p-2">
              {new Date(m.date).toISOString().slice(0, 10).replaceAll("-", ".")}
            </td>
            <td className="border p-2 text-center">{m.round}</td>
            <td className="border p-2">{m.opponent}</td>
            <td className="border p-2 text-center">{m.score}</td>
            <td className="border p-2 text-center">{m.rank ?? "-"}</td>
            <td className="border p-2 text-center">{m.boosters ?? "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

      <p className="mt-6">
        <a className="underline" href="/">
          Vissza a kezdőoldalra
        </a>
      </p>
    </main>
  );
}