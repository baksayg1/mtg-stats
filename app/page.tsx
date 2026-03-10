export default function Home() {
  return (
    <main className="min-h-screen p-10">
      <h1 className="text-4xl font-bold mb-6">MTG League Statisztika</h1>

      <p className="text-lg mb-4">
        Üdv a Magic the Gathering ligánk statisztikai oldalán.
      </p>

      <ul className="list-disc ml-6 space-y-2">
        <li>Örökrangsor</li>
        <li>Játékos statisztika</li>
        <li>Head-to-head statisztikák</li>
        <li>Verseny részletező meccslistával</li>
      </ul>

      <a
        href="/leaderboard"
        className="inline-block mt-6 px-4 py-2 bg-black text-white rounded"
      >
        Örökrangsor megnyitása
      </a>

      <a
        href="/players"
        className="inline-block mt-3 px-4 py-2 bg-black text-white rounded"
      >
        Játékos statisztika
      </a>
    </main>
  );
}