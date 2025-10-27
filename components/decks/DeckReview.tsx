import { useState } from "react";
import { VocabWord } from "@/types/vocab";
import { VocabReview } from "@/components/vocab/VocabReview";
import { completeDeck } from "@/hooks/useDeck";

interface DeckReviewProps {
  deckId: string;
  vocab: VocabWord[];
}

export function DeckReview({ deckId, vocab }: DeckReviewProps) {
  const [reviewComplete, setReviewComplete] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const handleReviewComplete = async () => {
    try {
      setIsCompleting(true);
      await completeDeck(deckId);
      setReviewComplete(true);
    } catch (error) {
      console.error("Failed to complete deck:", error);
    } finally {
      setIsCompleting(false);
    }
  };

  if (reviewComplete) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-6 text-center">
        <h2 className="text-2xl font-semibold text-green-600">
          🎉 Review Complete!
        </h2>
        <p className="text-gray-600">
          You've finished reviewing all words in this deck.
        </p>
        <button
          onClick={() => setReviewComplete(false)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          Review Again
        </button>
      </div>
    );
  }

  return (
    <div className="deck-review p-6 space-y-4">
      <h2 className="text-xl font-bold">Deck Review</h2>
      <VocabReview vocab={vocab} onComplete={handleReviewComplete} />

      {isCompleting && (
        <div className="text-blue-500 text-sm animate-pulse">
          Saving progress...
        </div>
      )}
    </div>
  );
}
