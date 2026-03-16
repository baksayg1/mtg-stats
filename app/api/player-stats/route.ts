import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function getRecordFromMatches(
  matchesData: Array<{
    player1: string;
    player2: string;
    gwin1: number;
    gwin2: number;
    draw: number;
  }>,
  player: string
) {
  let wins = 0;
  let losses = 0;
  let draws = 0;

  for (const m of matchesData) {
    if (m.gwin1 === m.gwin2) {
      draws++;
      continue;
    }

    if (m.player1 === player) {
      if (m.gwin1 > m.gwin2) wins++;
      else if (m.gwin2 > m.gwin1) losses++;
    } else {
      if (m.gwin2 > m.gwin1) wins++;
      else if (m.gwin1 > m.gwin2) losses++;
    }
  }

    const matches = matchesData.length;

    const matchPoints = wins * 3 + draws * 1;
    const maxPoints = matches * 3;

    const matchWinRate = maxPoints > 0 ? matchPoints / maxPoints : null;

  return {
    matches,
    wins,
    losses,
    draws,
    matchWinRate,
  };
}

function getColorStats(colors: Array<string | null | undefined>) {
  const stats = {
    W: 0,
    U: 0,
    B: 0,
    R: 0,
    G: 0,
  };

  for (const colorValue of colors) {
    if (!colorValue) continue;

    for (const ch of colorValue) {
      if (ch === "W") stats.W += 2;
      else if (ch === "U") stats.U += 2;
      else if (ch === "B") stats.B += 2;
      else if (ch === "R") stats.R += 2;
      else if (ch === "G") stats.G += 2;
      else if (ch === "w") stats.W += 1;
      else if (ch === "u") stats.U += 1;
      else if (ch === "b") stats.B += 1;
      else if (ch === "r") stats.R += 1;
      else if (ch === "g") stats.G += 1;
    }
  }

  return stats;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const player = (searchParams.get("player") ?? "").trim();

  if (!player) {
    return Response.json({ error: "Hiányzik a player paraméter" }, { status: 400 });
  }

  const events = await prisma.result.count({
    where: { player },
  });

  const placements = await prisma.result.groupBy({
  by: ["rank"],
  where: { player },
  _count: { rank: true },
});

  const avg = await prisma.result.aggregate({
    where: { player },
    _avg: { rank: true },
  });

const matchesData = await prisma.match.findMany({
  where: {
    OR: [{ player1: player }, { player2: player }],
  },
  orderBy: [
    { event: { date: "desc" } },
    { round: "asc" },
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

const playerResults = await prisma.result.findMany({
  where: { player },
  orderBy: {
    event: {
      date: "asc",
    },
  },
  select: {
    eventId: true,
    rank: true,
    color: true,
    event: {
      select: {
        date: true,
      },
    },
  },
});

const resultMap = Object.fromEntries(
  playerResults.map((r) => [r.eventId, r.rank])
);

const colorStats = getColorStats(playerResults.map((r) => r.color));

const placementTimeline = playerResults
  .filter((r) => r.rank !== null && r.rank !== undefined)
  .map((r) => ({
    date: r.event.date,
    rank: r.rank,
  }));

  const lol8Placements = await prisma.result.groupBy({
  by: ["rank"],
  where: {
    player,
    event: {
      type: "LOL8",
    },
  },
  _count: { rank: true },
});

  const lol8Events = await prisma.result.findMany({
    where: {
      player,
      event: {
        type: "LOL8",
      },
    },
    select: {
      eventId: true,
      rank: true,
    },
  });

  const lol8EventIds = lol8Events.map((r) => r.eventId);

  const lol8Avg = await prisma.result.aggregate({
    where: {
      player,
      event: {
        type: "LOL8",
      },
    },
    _avg: { rank: true },
  });

  const lol8MatchesData =
    lol8EventIds.length > 0
      ? await prisma.match.findMany({
          where: {
            eventId: { in: lol8EventIds },
            OR: [{ player1: player }, { player2: player }],
          },
          select: {
            player1: true,
            player2: true,
            gwin1: true,
            gwin2: true,
            draw: true,
          },
        })
      : [];

      const matchList = matchesData.map((m) => {
  const opponent = m.player1 === player ? m.player2 : m.player1;

  const score =
    m.draw && m.draw > 0
      ? `${m.gwin1}-${m.gwin2}-${m.draw}`
      : m.player1 === player
      ? `${m.gwin1}-${m.gwin2}`
      : `${m.gwin2}-${m.gwin1}`;

  return {
    date: m.event.date,
    round: m.round,
    opponent,
    score,
    rank: resultMap[m.eventId] ?? null,
    boosters: [m.event.b1, m.event.b2, m.event.b3].filter(Boolean).join("-"),
  };
});

  const overallRecord = getRecordFromMatches(matchesData, player);
  const lol8Record = getRecordFromMatches(lol8MatchesData, player);

  return Response.json({
    player,
    overall: {
      events,
      avgRank: avg._avg.rank,
      matches: overallRecord.matches,
      wins: overallRecord.wins,
      losses: overallRecord.losses,
      draws: overallRecord.draws,
      matchWinRate: overallRecord.matchWinRate,
    },
    lol8: {
      events: lol8Events.length,
      avgRank: lol8Avg._avg.rank,
      matches: lol8Record.matches,
      wins: lol8Record.wins,
      losses: lol8Record.losses,
      draws: lol8Record.draws,
      matchWinRate: lol8Record.matchWinRate,
    },
    placements,
    lol8Placements,
    colorStats,
    placementTimeline,
    matchList,
  });
}