import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  const form = await req.formData();

  const matches = form.get("matches");
  const results = form.get("results");
  const events = form.get("events");

  if (!(matches instanceof File) || !(results instanceof File) || !(events instanceof File)) {
    return Response.json({ error: "Hiányzó fájl." }, { status: 400 });
  }

  // =========================
  // 1) EVENTS IMPORT
  // =========================

  const eventsText = await events.text();
  const eventsLines = eventsText.split(/\r?\n/);

  let importedEvents = 0;

  for (let i = 1; i < eventsLines.length; i++) {
    const row = eventsLines[i].trim();
    if (!row) continue;

    const cols = row.split(";");

    if (i < 5) console.log("EVENT DEBUG:", cols);

const id = cols[0];
const type = cols[1] || null;
const subtype = cols[2] || null;
const ful = cols[3] || null;
const dateStr = cols[4];
const place = cols[5] || null;
const subsubformat = cols[6] || null;
const subformat = cols[7] || null;
const format = cols[8] || null;
const tp = cols[9] || null;
const b1 = cols[10] || null;
const b2 = cols[11] || null;
const b3 = cols[12] || null;

if (!id || !dateStr) continue;

const date = new Date(dateStr.replace(/\./g, "-"));

await prisma.event.upsert({
  where: { id },
  update: {
    date,
    place,
    type,
    subtype,
    ful,
    format,
    subformat,
    subsubformat,
    tp,
    b1,
    b2,
    b3,
  },
  create: {
    id,
    date,
    place,
    type,
    subtype,
    ful,
    format,
    subformat,
    subsubformat,
    tp,
    b1,
    b2,
    b3,
  },
});

    importedEvents++;
  }

  // =========================
  // 2) MATCHES IMPORT
  // =========================

  const matchesText = await matches.text();
  const matchesLines = matchesText.split(/\r?\n/);

  console.log("MATCH sorok száma:", matchesLines.length);

  await prisma.match.deleteMany();

  const matchData = [];
  let skippedMatches = 0;

  for (let i = 1; i < matchesLines.length; i++) {
    const row = matchesLines[i].trim();
    if (!row) continue;

    const cols = row.split(";");

    const eventId = cols[0];
    const round = cols[1];
    const player1 = cols[2];
    const player2 = cols[3];
    const gwin1 = cols[4];
    const gwin2 = cols[5];
    const draw = cols[6];

    if (!eventId || !round || !player1 || !player2) {
      skippedMatches++;
      continue;
    }

    matchData.push({
      eventId,
      round: Number(round),
      player1,
      player2,
      gwin1: Number(gwin1 || 0),
      gwin2: Number(gwin2 || 0),
      draw: Number(draw || 0),
    });
  }

  await prisma.match.createMany({
    data: matchData,
  });

  const matchCount = await prisma.match.count();

  // =========================
  // 3) RESULTS IMPORT
  // =========================

  const resultsText = await results.text();
  const resultsLines = resultsText.split(/\r?\n/);

  console.log("RESULT sorok száma:", resultsLines.length);

  await prisma.result.deleteMany();

  const resultData = [];
  let skippedResults = 0;

  for (let i = 1; i < resultsLines.length; i++) {
    const row = resultsLines[i].trim();
    if (!row) continue;

    const cols = row.split(";");

    const eventId = cols[0];
    const rank = cols[1];
    const player = cols[2];
    const points = cols[3];
    const wld = cols[4];
    const omp = cols[5];
    const gwp = cols[6];
    const ogp = cols[7];
    const seat = cols[8];
    const color = cols[9];

    if (!eventId || !rank || !player || !points) {
      skippedResults++;
      continue;
    }

    let wins = 0;
    let losses = 0;
    let draws = 0;

    if (wld) {
      const parts = wld.split("/");

      if (parts.length === 3) {
        wins = Number(parts[0]) || 0;
        losses = Number(parts[1]) || 0;
        draws = Number(parts[2]) || 0;
      }
    }

  resultData.push({
    eventId,
    player,
    rank: Number(rank),
    points: Number(points),
    wins,
    losses,
    draws,
    omp: omp ? Number(omp.replace(",", ".")) : null,
    gwp: gwp ? Number(gwp.replace(",", ".")) : null,
    ogp: ogp ? Number(ogp.replace(",", ".")) : null,
    seat: seat || null,
    color: color || null,
    });
  }

  await prisma.result.createMany({
    data: resultData,
  });

  const resultCount = await prisma.result.count();
  const eventCount = await prisma.event.count();

  return Response.json({
    importedEvents,
    totalEventsInDb: eventCount,
    importedMatches: matchData.length,
    skippedMatches,
    totalMatchesInDb: matchCount,
    importedResults: resultData.length,
    skippedResults,
    totalResultsInDb: resultCount,
  });
}