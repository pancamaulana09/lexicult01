import { NextResponse } from 'next/server';
import vocabService from '@/services/vocabService';

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  try {
    const deleted = await vocabService.deleteWord(id);
    return NextResponse.json({ ok: true, data: deleted });
  } catch (err) {
    console.error('DELETE /api/vocab/words/[id] error', err);
    return NextResponse.json({ ok: false, error: 'Failed to delete word' }, { status: 500 });
  }
}
