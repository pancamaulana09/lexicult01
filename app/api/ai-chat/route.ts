// app/api/ai-chat/route.ts
import { NextRequest } from 'next/server';

const N8N_WEBHOOK_URL = 'https://lexicult-agent.onrender.com/webhook/22f29a1d-3096-4026-8e1a-9497fce562c5/chat';

export async function POST(request: NextRequest) {
  try {
    // Ambil body asli dari request frontend
    const body = await request.json();

    // Forward ke n8n
    const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!n8nResponse.ok) {
      console.error('n8n webhook error:', n8nResponse.status, await n8nResponse.text());
      return Response.json(
        { error: 'AI service temporarily unavailable' },
        { status: n8nResponse.status }
      );
    }

    // Ambil respons dari n8n
    const n8nData = await n8nResponse.json();

    // Sesuaikan format respons agar sesuai dengan ekspektasi ChatService
    // Pastikan n8n mengembalikan { output: string } atau sesuaikan di sini
    return Response.json({
      output: n8nData.output || n8nData.message || 'Tidak ada respons dari AI.',
      success: true,
    });

  } catch (error) {
    console.error('Proxy to n8n failed:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}