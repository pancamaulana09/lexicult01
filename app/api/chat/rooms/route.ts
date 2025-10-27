import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get current user ID (replace with actual auth)
    const userId = 1; // This should come from auth context

    // Fetch chat rooms for the user
    const chatRooms = await prisma.chatParticipant.findMany({
      where: { userId },
      include: {
        room: {
          include: {
            participants: {
              include: {
                user: {
                  select: {
                    id: true,
                    displayName: true,
                    imageUrl: true
                  }
                }
              }
            },
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              include: {
                sender: {
                  select: {
                    displayName: true,
                    imageUrl: true
                  }
                }
              }
            }
          }
        }
      }
    });

    // Transform data
    const rooms = chatRooms.map((participant: any) => {
      const room = participant.room;
      const lastMessage = room.messages[0];

      return {
        id: room.id,
        name: room.name,
        isGroup: room.isGroup,
        lastMessage: lastMessage ? {
          content: lastMessage.content,
          sender: lastMessage.sender,
          createdAt: lastMessage.createdAt.toISOString()
        } : undefined,
        participants: room.participants.map((p: any) => ({
          user: p.user,
          role: 'member' // Could be expanded with roles
        })),
        unreadCount: 0, // Calculate based on read status
        isOnline: room.participants.some((p: any) => p.userId !== userId) // Simplified online status
      };
    });

    return new Response(JSON.stringify({ rooms }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching chat rooms:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Something went wrong'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, participantIds, isGroup = false } = body;

    // Get current user ID (replace with actual auth)
    const userId = 1;

    // Create new chat room
    const chatRoom = await prisma.chatRoom.create({
      data: {
        name: isGroup ? name : null,
        isGroup,
        participants: {
          create: [userId, ...participantIds].map(id => ({
            userId: id
          }))
        }
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                displayName: true,
                imageUrl: true
              }
            }
          }
        }
      }
    });

    return new Response(JSON.stringify({
      room: {
        id: chatRoom.id,
        name: chatRoom.name,
        isGroup: chatRoom.isGroup,
        participants: chatRoom.participants.map(p => ({
          user: p.user,
          role: 'member'
        })),
        unreadCount: 0,
        isOnline: false
      }
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error creating chat room:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Something went wrong'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}