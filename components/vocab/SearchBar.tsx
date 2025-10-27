// components/vocab/SearchBar.tsx
"use client";

import { useState } from "react";

export function SearchBar() {
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `/vocab?search=${encodeURIComponent(query)}`;
  };

  return (
    <form onSubmit={handleSearch} className="mb-6">
      <input
        type="text"
        placeholder="Cari kosakata..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
      />
    </form>
  );
}