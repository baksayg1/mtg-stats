export default function HomePage() {
  return (
    <main className="max-w-xl mx-auto p-10">
      <h1 className="text-3xl font-bold mb-6">
        LOL statisztikák
      </h1>

      <p className="mb-4">
        Ezeken az oldalakon a LOL eredményeit lehet megtekinteni.
      </p>

      <p className="mb-4">
        Válassz a fenti menüből:
      </p>

      <ul className="list-disc ml-6 space-y-2">
        <li>
          <strong>Events</strong> – a versenyek eredményei
        </li>
        <li>
          <strong>Players</strong> – a játékosok statisztikái
        </li>
        <li>
          <strong>Head-to-Head</strong> – egymás elleni eredmények
        </li>
      </ul>
    </main>
  );
}