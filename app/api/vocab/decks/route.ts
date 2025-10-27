import { NextResponse } from 'next/server';
import vocabService from '@/services/vocabService';

export async function GET() {
  try {
    const decks = await vocabService.listDecks();
    return NextResponse.json({ ok: true, data: decks });
  } catch (err) {
    console.error('GET /api/vocab/decks error', err);
    return NextResponse.json({ ok: false, error: 'Failed to fetch decks' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body || !body.title) {
      return NextResponse.json({ ok: false, error: 'Missing title' }, { status: 400 });
    }

    const deck = await vocabService.createDeck({
      title: String(body.title),
      description: body.description || '',
      category: body.category || '',
      level: body.level || 'A1',
      difficulty: body.difficulty || 'EASY',
      imageUrl: body.imageUrl || null,
      color: body.color || null,
      icon: body.icon || null,
    });

    return NextResponse.json({ ok: true, data: deck }, { status: 201 });
  } catch (err) {
    console.error('POST /api/vocab/decks error', err);
    return NextResponse.json({ ok: false, error: 'Failed to create deck' }, { status: 500 });
  }
}
