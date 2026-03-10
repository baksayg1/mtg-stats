"use client";

import { useRouter } from "next/navigation";

export default function EventSelect({
  events,
  selectedId,
}: {
  events: { id: string; date: string }[];
  selectedId: string;
}) {
  const router = useRouter();

  return (
    <select
      className="border p-2 rounded w-full"
      value={selectedId}
      onChange={(e) => router.push(`/events?id=${e.target.value}`)}
    >
      {events.map((e) => (
        <option key={e.id} value={e.id}>
          {e.id} – {e.date}
        </option>
      ))}
    </select>
  );
}