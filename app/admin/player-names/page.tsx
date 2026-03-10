import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function PlayerNamesPage() {
  const matches = await prisma.match.findMany({
    select: {
      player1: true,
      player2: true,
    },
  });

  const results = await prisma.result.findMany({
    select: {
      player: true,
    },
  });

  const names = new Set<string>();

  for (const match of matches) {
    if (match.player1?.trim()) names.add(match.player1.trim());
    if (match.player2?.trim()) names.add(match.player2.trim());
  }

  for (const result of results) {
    if (result.player?.trim()) names.add(result.player.trim());
  }

  const sortedNames = Array.from(names).sort((a, b) =>
    a.localeCompare(b, "hu")
  );

  return (
    <main className="min-h-screen p-10 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Összes játékosnév</h1>

      <p className="mb-4">Összesen: {sortedNames.length} különböző név</p>

      <ul className="space-y-1">
        {sortedNames.map((name) => (
          <li key={name} className="border-b pb-1">
            {name}
          </li>
        ))}
      </ul>
    </main>
  );
}