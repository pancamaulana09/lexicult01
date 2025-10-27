import { NextResponse } from 'next/server';
import vocabService from '@/services/vocabService';

export async function GET() {
  try {
    const words = await vocabService.listWords();
    return NextResponse.json({ ok: true, data: words });
  } catch (err) {
    console.error('GET /api/vocab/words error', err);
    return NextResponse.json({ ok: false, error: 'Failed to fetch words' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body || !body.term || !body.deckId) {
      return NextResponse.json({ ok: false, error: 'Missing required fields' }, { status: 400 });
    }

    const word = await vocabService.createWord({
      deckId: String(body.deckId),
      term: String(body.term),
      translation: body.translation || '',
      definition: body.definition || '',
      example: body.example || '',
      exampleTranslation: body.exampleTranslation || '',
      level: body.level || 'A1',
      difficulty: body.difficulty || 'EASY',
      category: body.category || '',
      phonetic: body.phonetic || '',
      partOfSpeech: body.partOfSpeech || '',
      imageUrl: body.imageUrl || null,
    });

    return NextResponse.json({ ok: true, data: word }, { status: 201 });
  } catch (err) {
    console.error('POST /api/vocab/words error', err);
    return NextResponse.json({ ok: false, error: 'Failed to create word' }, { status: 500 });
  }
}
