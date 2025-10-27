import Link from 'next/link';
import { VocabDeck } from '../../types';
import { ProgressBar } from '../ui/ProgressBar';

interface DeckListProps {
  decks: VocabDeck[];
}

export function DeckList({ decks }: DeckListProps) {
  return (
    <div className="deck-list">
      <h2>Vocabulary Decks</h2>
      <div className="decks-grid">
        {decks.map(deck => (
          <Link href={`/decks/${deck.slug}`} key={deck.id} className="deck-card">
            <h3>{deck.title}</h3>
            <p>{deck.description}</p>
            {deck.userProgress && (
              <div className="deck-progress">
                <span>Progress: {deck.userProgress.progress}%</span>
                <ProgressBar progress={deck.userProgress.progress} />
                {deck.userProgress.completed && (
                  <span className="completed-badge">Completed</span>
                )}
              </div>
            )}
            <div className="tags">
              {deck.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}