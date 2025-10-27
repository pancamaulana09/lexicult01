// src/components/admin/ActivityFeed.tsx
"use client";

export function ActivityFeed() {
  const events = [
    { id: "1", type: "STORY_CREATED", message: "New story published: 'Tokyo Nights'", time: "2m ago" },
    { id: "2", type: "GRAMMAR_ADDED", message: "Grammar topic 'Particles' added", time: "5m ago" },
    { id: "3", type: "USER_PROMOTED", message: "User @linguist promoted to admin", time: "10m ago" },
  ];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      <h3 className="font-bold text-lg mb-3">Recent Activity</h3>
      <ul className="space-y-3">
        {events.map((e) => (
          <li key={e.id} className="text-sm">
            <span className="text-gray-300">{e.message}</span>{" "}
            <span className="text-gray-500 text-xs">{e.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}