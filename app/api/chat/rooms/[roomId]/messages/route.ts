import { NextRequest } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { userId: clerkId } = getAuth(request);

    if (!clerkId) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { roomId } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get current user by Clerk ID
    const currentUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true }
    });

    if (!currentUser) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const userId = currentUser.id;

    // Check if user is participant in the room
    const participant = await prisma.chatParticipant.findFirst({
      where: {
        roomId,
        userId
      }
    });

    if (!participant) {
      return new Response(JSON.stringify({ error: 'Access denied' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Fetch messages
    const messages = await prisma.message.findMany({
      where: { roomId },
      include: {
        sender: {
          select: {
            id: true,
            displayName: true,
            imageUrl: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    // Transform messages
    const transformedMessages = messages.reverse().map(message => ({
      id: message.id,
      content: message.content,
      senderId: message.senderId,
      sender: message.sender,
      createdAt: message.createdAt.toISOString(),
      read: message.read,
      edited: false, // Could be added to schema
      reactions: [] // Could be added to schema
    }));

    return new Response(JSON.stringify({ messages: transformedMessages }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Something went wrong'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { userId: clerkId } = getAuth(request);

    if (!clerkId) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { roomId } = await params;
    const body = await request.json();
    const { content } = body;

    // Get current user by Clerk ID
    const currentUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true }
    });

    if (!currentUser) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const userId = currentUser.id;

    // Check if user is participant in the room
    const participant = await prisma.chatParticipant.findFirst({
      where: {
        roomId,
        userId
      }
    });

    if (!participant) {
      return new Response(JSON.stringify({ error: 'Access denied' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        roomId,
        senderId: userId,
        content
      },
      include: {
        sender: {
          select: {
            id: true,
            displayName: true,
            imageUrl: true
          }
        }
      }
    });

    // Transform response
    const transformedMessage = {
      id: message.id,
      content: message.content,
      senderId: message.senderId,
      sender: message.sender,
      createdAt: message.createdAt.toISOString(),
      read: message.read,
      edited: false,
      reactions: []
    };

    return new Response(JSON.stringify({ message: transformedMessage }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error creating message:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Something went wrong'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}