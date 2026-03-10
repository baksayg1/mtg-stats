export async function GET() {
  return Response.json([
    {
      player: "Gergő",
      events: 42,
      avgRank: 2.1,
      matchWinRate: 0.64,
    },
    {
      player: "Balázs",
      events: 38,
      avgRank: 2.8,
      matchWinRate: 0.55,
    },
    {
      player: "Zoli",
      events: 40,
      avgRank: 3.2,
      matchWinRate: 0.48,
    },
  ]);
}