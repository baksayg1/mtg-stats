import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  const results = await prisma.result.findMany({
    select: { player: true },
  });

  const uniquePlayers = [...new Set(results.map((r) => r.player?.trim()))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, "hu", { sensitivity: "base" }));

  return Response.json(uniquePlayers);
}