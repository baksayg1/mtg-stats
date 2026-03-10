import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const playerA = (searchParams.get("a") ?? "").trim();
  const playerB = (searchParams.get("b") ?? "").trim();

  if (!playerA || !playerB) {
    return Response.json(
      { error: "Hiányzik az egyik játékos paraméter" },
      { status: 400 }
    );
  }

  const matches = await prisma.match.findMany({
    where: {
      OR: [
        {
          AND: [{ player1: playerA }, { player2: playerB }],
        },
        {
          AND: [{ player1: playerB }, { player2: playerA }],
        },
      ],
    },
    orderBy: [
      { event: { date: "desc" } },
      { round: "asc" },
      { id: "asc" },
    ],
    select: {
      eventId: true,
      round: true,
      player1: true,
      player2: true,
      gwin1: true,
      gwin2: true,
      draw: true,
      event: {
        select: {
          date: true,
          b1: true,
          b2: true,
          b3: true,
        },
      },
    },
  });

const matchList = matches.map((m) => {
  let aWins = 0;
  let bWins = 0;
  let draws = m.draw ?? 0;

  if (m.player1 === playerA) {
    aWins = m.gwin1;
    bWins = m.gwin2;
  } else {
    aWins = m.gwin2;
    bWins = m.gwin1;
  }

  const score =
    draws > 0 ? `${aWins}-${bWins}-${draws}` : `${aWins}-${bWins}`;

  const boosters = [m.event.b1, m.event.b2, m.event.b3]
    .filter(Boolean)
    .join("-");

  return {
    id: m.eventId,
    date: m.event.date,
    round: m.round,
    score,
    boosters,
    aWins,
    bWins,
    draws,
  };
});

  return Response.json({
    playerA,
    playerB,
    matchList,
  });
}