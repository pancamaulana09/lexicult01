// components/vocab/VocabTable.tsx
import Link from "next/link";

export function VocabTable({ vocab }: { vocab: any[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg">
        <thead>
          <tr className="bg-gray-100 dark:bg-gray-700">
            <th className="py-3 px-4 text-left">Kata</th>
            <th className="py-3 px-4 text-left">Terjemahan</th>
            <th className="py-3 px-4 text-left">Level</th>
            <th className="py-3 px-4 text-left">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {vocab.map((item) => (
            <tr key={item.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750">
              <td className="py-3 px-4">{item.term}</td>
              <td className="py-3 px-4">{item.translation}</td>
              <td className="py-3 px-4">{item.level}</td>
              <td className="py-3 px-4">
                <Link
                  href={`/vocab/${item.id}`}
                  className="text-blue-500 hover:underline"
                >
                  Edit
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}