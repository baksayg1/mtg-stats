import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  // Létrehozunk egy teszt eventet
  await prisma.event.upsert({
  where: { id: "TEST_EVENT_1" },
  update: { date: new Date() },
  create: { id: "TEST_EVENT_1", date: new Date() },
});

  const eventCount = await prisma.event.count();
  const matchCount = await prisma.match.count();
  const resultCount = await prisma.result.count();

  return Response.json({ eventCount, matchCount, resultCount });
}