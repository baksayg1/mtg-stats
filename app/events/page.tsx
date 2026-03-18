import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function EventsPage({
  searchParams,
}: {
  searchParams?: Promise<{ id?: string }>;
}) {
  const params = (await searchParams) ?? {};

  const events = await prisma.event.findMany({
    where: {
      id: { not: "TEST_EVENT_1" },
    },
    orderBy: { date: "desc" },
  });

  const selectedId = params.id ?? events[0]?.id;

  const event = selectedId
    ? await prisma.event.findUnique({
        where: { id: selectedId },
      })
    : null;

  const results = await prisma.result.findMany({
    where: { eventId: selectedId },
    orderBy: { rank: "asc" },
  });

  const matches = await prisma.match.findMany({
    where: { eventId: selectedId },
    orderBy: [{ round: "asc" }, { id: "asc" }],
  });

  console.log("matches count:", matches.length);
  console.log(
    "rounds:",
    [...new Set(matches.map((m) => m.round))].sort((a, b) => a - b)
  );
  console.log("first match:", matches[0]);

  if (!event) {
    return <main className="p-10">Nincs esemény.</main>;
  }

  const formatDate = (d: Date) =>
    d.toISOString().slice(0, 10).replaceAll("-", ".");

  const rounds = [...new Set(matches.map((m) => m.round))].sort((a, b) => a - b);

  const formatMatchScore = (gwin1: number, gwin2: number, draw: number) => {
    if (draw > 0) {
      return `${gwin1}-${gwin2}-${draw}`;
    }

    return `${gwin1}-${gwin2}`;
  };

  return (
    <main className="min-h-screen p-10 max-w-xl text-gray-900 dark:text-gray-100">
      <h1 className="text-3xl font-bold mb-6">Események</h1>

      <form method="GET" className="mb-6">
        <label className="block">
          <div className="mb-1 font-medium">Esemény kiválasztása</div>

          <select
            name="id"
            defaultValue={event.id}
            className="border p-2 rounded w-full mb-3 bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-700"
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.id} – {formatDate(e.date)}
              </option>
            ))}
          </select>

          <button
            className="px-4 py-2 bg-black text-white rounded dark:bg-gray-200 dark:text-gray-900"
            type="submit"
          >
            Betöltés
          </button>
        </label>
      </form>

      <div className="border rounded p-4 space-y-2 bg-gray-50 border-gray-300 dark:bg-gray-800 dark:border-gray-700">
        <div>
          <strong>Esemény sorszáma:</strong> {event.id}
        </div>

        <div>
          <strong>Időpont:</strong> {formatDate(event.date)}
        </div>

        <div>
          <strong>Helyszín:</strong> {event.place}
        </div>

        <div>
          <strong>Típus:</strong> {event.type}
        </div>

        <div>
          <strong>Formátum1:</strong> {event.format}
        </div>

        <div>
          <strong>Formátum2:</strong> {event.subformat}
        </div>

        <div>
          <strong>Formátum3:</strong> {event.subsubformat}
        </div>

        <div>
          <strong>Booster1:</strong> {event.b1}
        </div>

        <div>
          <strong>Booster2:</strong> {event.b2}
        </div>

        <div>
          <strong>Booster3:</strong> {event.b3}
        </div>
      </div>

      <h2 className="text-2xl font-bold mt-10 mb-4">Végeredmény</h2>

      <table className="border-collapse border w-full text-sm border-gray-300 dark:border-gray-700">
        <thead>
          <tr className="bg-gray-200 dark:bg-gray-700">
            <th className="border p-2 border-gray-300 dark:border-gray-700">Helyezés</th>
            <th className="border p-2 border-gray-300 dark:border-gray-700">Játékos</th>
            <th className="border p-2 border-gray-300 dark:border-gray-700">Pont</th>
            <th className="border p-2 border-gray-300 dark:border-gray-700">W/L/D</th>
            <th className="border p-2 border-gray-300 dark:border-gray-700">OMP</th>
            <th className="border p-2 border-gray-300 dark:border-gray-700">GWP</th>
            <th className="border p-2 border-gray-300 dark:border-gray-700">OGP</th>
            <th className="border p-2 border-gray-300 dark:border-gray-700">Seat</th>
            <th className="border p-2 border-gray-300 dark:border-gray-700">Szín</th>
          </tr>
        </thead>

        <tbody>
          {results.map((r) => (
            <tr key={r.id} className="dark:bg-gray-900">
              <td className="border p-2 border-gray-300 dark:border-gray-700">{r.rank}</td>
              <td className="border p-2 border-gray-300 dark:border-gray-700">{r.player}</td>
              <td className="border p-2 border-gray-300 dark:border-gray-700">{r.points}</td>
              <td className="border p-2 border-gray-300 dark:border-gray-700">
                {r.wins}/{r.losses}/{r.draws}
              </td>
              <td className="border p-2 border-gray-300 dark:border-gray-700">{r.omp ?? "-"}</td>
              <td className="border p-2 border-gray-300 dark:border-gray-700">{r.gwp ?? "-"}</td>
              <td className="border p-2 border-gray-300 dark:border-gray-700">{r.ogp ?? "-"}</td>
              <td className="border p-2 border-gray-300 dark:border-gray-700">{r.seat ?? "-"}</td>
              <td className="border p-2 border-gray-300 dark:border-gray-700">{r.color ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="text-2xl font-bold mt-10 mb-4">Meccsek</h2>

      <div className="space-y-4">
        {rounds.map((round) => {
          const roundMatches = matches.filter((m) => m.round === round);

          return (
            <div
              key={round}
              className="border rounded p-4 bg-gray-50 border-gray-300 dark:bg-gray-800 dark:border-gray-700"
            >
              <h3 className="text-lg font-semibold mb-2">{round}. forduló</h3>

              <div className="space-y-2 mt-2">
                {roundMatches.map((m) => (
                  <div
                    key={m.id}
                    className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center"
                  >
                    <div className="text-right">{m.player1}</div>

                    <div className="font-mono text-center">
                      {formatMatchScore(m.gwin1, m.gwin2, m.draw)}
                    </div>

                    <div>{m.player2}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}