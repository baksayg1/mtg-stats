export default async function LeaderboardPage() {
  const res = await fetch("http://localhost:3000/api/hello", { cache: "no-store" });
  const data = await res.json();

  return (
    <main className="min-h-screen p-10">
      <h1 className="text-3xl font-bold mb-6">Örökrangsor</h1>

      <table className="border-collapse border w-full max-w-3xl">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2 text-left">Játékos</th>
            <th className="border p-2 text-left">Versenyek</th>
            <th className="border p-2 text-left">Átlag helyezés</th>
            <th className="border p-2 text-left">Match win %</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row: any) => (
            <tr key={row.player}>
              <td className="border p-2">{row.player}</td>
              <td className="border p-2">{row.events}</td>
              <td className="border p-2">{row.avgRank}</td>
              <td className="border p-2">
                {(row.matchWinRate * 100).toFixed(1)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-6">
        <a className="underline" href="/">
          Vissza a kezdőoldalra
        </a>
      </p>
    </main>
  );
}