// utils/parseStoryContent.ts
import { DictionaryEntryWithTerm } from '@/types/Stories';

export interface AnnotatedWord {
  type: 'vocab' | 'text';
  term: string;
  entry?: DictionaryEntry;
}

export function parseStoryContent(
  content: string,
  vocabulary: DictionaryEntryWithTerm[] = []
): AnnotatedWord[] {
  const tokens = content.split(/(\s+|[.,!?;:()])/);
  const result: AnnotatedWord[] = [];

  for (const token of tokens) {
    if (!token.trim()) {
      result.push({ type: 'text', term: token });
      continue;
    }

    const cleanToken = token.toLowerCase().replace(/[.,!?;:()]+$/, '');
    const vocabMatch = vocabulary.find((v) => v.term.toLowerCase() === cleanToken);

    result.push({
      type: vocabMatch ? 'vocab' : 'text',
      term: token,
      entry: vocabMatch || undefined,
    });
  }

  return result;
}