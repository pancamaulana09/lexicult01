import { NextResponse } from 'next/server';
import vocabService from '@/services/vocabService';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  try {
    const body = await req.json();
    const updated = await vocabService.updateDeck(id, body || {});
    return NextResponse.json({ ok: true, data: updated });
  } catch (err) {
    console.error('PATCH /api/vocab/decks/[id] error', err);
    return NextResponse.json({ ok: false, error: 'Failed to update deck' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  try {
    const deleted = await vocabService.deleteDeck(id);
    return NextResponse.json({ ok: true, data: deleted });
  } catch (err) {
    console.error('DELETE /api/vocab/decks/[id] error', err);
    return NextResponse.json({ ok: false, error: 'Failed to delete deck' }, { status: 500 });
  }
}
