// components/vocab/SRSButtons.tsx
export function SRSButtons({ onAnswer }: { onAnswer: (rating: 0 | 1 | 2 | 3, answer: string) => void }) {
  return (
    <div className="mt-6 space-y-3">
      <button
        onClick={() => onAnswer(0, "")}
        className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
      >
        Again
      </button>
      <button
        onClick={() => onAnswer(1, "")}
        className="w-full py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
      >
        Hard
      </button>
      <button
        onClick={() => onAnswer(2, "")}
        className="w-full py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
      >
        Good
      </button>
      <button
        onClick={() => onAnswer(3, "")}
        className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
      >
        Easy
      </button>
    </div>
  );
}