"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLOR_LABELS: Record<string, string> = {
  W: "White",
  U: "Blue",
  B: "Black",
  R: "Red",
  G: "Green",
};

const PIE_COLORS: Record<string, string> = {
  W: "#e5e7eb",
  U: "#60a5fa",
  B: "#374151",
  R: "#f87171",
  G: "#4ade80",
};

function CustomPlacementTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-white border rounded px-3 py-2 text-sm shadow">
      <div className="font-medium">Verseny dátuma: {label}</div>
      <div>Helyezés: {payload[0].value}. hely</div>
    </div>
  );
}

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

const COLOR_ORDER = ["W", "U", "B", "R", "G"];

const colorChartData = stats?.colorStats
  ? COLOR_ORDER.map((key) => ({
      key,
      name: COLOR_LABELS[key],
      value: Number(stats.colorStats[key] ?? 0),
    })).filter((item) => item.value > 0)
  : [];

const placementChartData = stats?.placementTimeline
  ? stats.placementTimeline.map((item: any) => ({
      date: new Date(item.date).toISOString().slice(0, 10).replaceAll("-", "."),
      rank: Number(item.rank),
    }))
  : [];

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
    <div className="font-semibold mb-4">Alap statisztikák</div>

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
          <td className="border p-2 font-medium">Win %</td>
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
    <div className="font-semibold mb-4">Színek</div>

    {colorChartData.length > 0 ? (
      <>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={colorChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                startAngle={90}
                endAngle={-270}
                label={({ x, y, name, percent }) => {
                const text = `${name} ${((percent ?? 0) * 100).toFixed(0)}%`;

                if (name === "White") {
                  return (
                    <text
                      x={(x ?? 0) + 24}
                      y={y}
                      fill="white"
                      stroke="black"
                      strokeWidth={1.6}
                      paintOrder="stroke"
                      fontSize={16}
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {text}
                    </text>
                  );
                }

                return text;
              }}
              >
                {colorChartData.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={PIE_COLORS[entry.key] ?? "#9ca3af"}
                    stroke="#111827"
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}`, "Súly"]} />
              <Legend
                    formatter={(value: string) =>
                      value === "White" ? (
                        <span style={{ color: "white", textShadow: "0 0 2px black" }}>
                          {value}
                        </span>
                      ) : (
                        value
                      )
                    }
                  />
            </PieChart>
          </ResponsiveContainer>
        </div>

             </>
    ) : (
      <div>Nincs megjeleníthető színadat.</div>
    )}
  </div>
)}

{stats && (
  <div className="border rounded p-4 max-w-xl bg-gray-50 mt-6">
    <div className="font-semibold mb-4">Helyezések</div>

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
  <div className="border rounded p-4 max-w-3xl bg-gray-50 mt-6">
    <div className="font-semibold mb-4">Helyezések időben</div>

    {placementChartData.length > 0 ? (
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={placementChartData}
            margin={{ top: 20, right: 20, left: 10, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="date"
              angle={-90}
              textAnchor="end"
              height={80}
            />

            <YAxis
              type="number"
              domain={[1, 8]}
              ticks={[1, 2, 3, 4, 5, 6, 7, 8]}
              reversed
              allowDecimals={false}
              interval={0}
            />

            <Tooltip content={<CustomPlacementTooltip />} />

            <Line
                type="linear"
                dataKey="rank"
                name="Helyezés"
                stroke="transparent"
                dot={{ r: 4, fill: "#2563eb" }}
                activeDot={{ r: 6, fill: "#2563eb" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    ) : (
      <div>Nincs megjeleníthető helyezésadat.</div>
    )}
  </div>
)}

{stats && (
  <div className="border rounded p-4 max-w-xl bg-gray-50 mt-6">
    <div className="font-semibold mb-4">Meccsek</div>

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