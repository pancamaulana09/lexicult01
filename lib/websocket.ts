import { WebSocket, WebSocketServer } from 'ws';
import prisma from './prisma';

interface Client {
  ws: WebSocket;
  userId: number;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Client> = new Map();

  init(server: any) {
    if (this.wss) return; // prevent multiple inits
    this.wss = new WebSocketServer({ server, path: '/api/messages/ws' });

    this.wss.on('connection', (ws: WebSocket, request: any) => {
      const userIdHeader = request.headers['user-id'];
      if (!userIdHeader) {
        ws.close();
        return;
      }

      const userId = parseInt(userIdHeader as string, 10);
      if (isNaN(userId)) {
        ws.close();
        return;
      }

      const clientId = `${userId}-${Date.now()}`;
      this.clients.set(clientId, { ws, userId });

      ws.on('message', async (message: string) => {
        try {
          const data = JSON.parse(message);
          switch (data.type) {
            case 'typing':
              await this.broadcastTyping(data.roomId, userId, data.isTyping);
              break;
            case 'message':
              // optionally save message to DB here, then broadcast
              await this.broadcastMessage(data.message);
              break;
            default:
              console.warn('Unknown message type:', data.type);
          }
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      });

      ws.on('close', () => this.clients.delete(clientId));
      ws.on('error', () => this.clients.delete(clientId));
    });
  }

  async broadcastMessage(message: any) {
    if (!message.roomId) return;

    const participants = await prisma.chatParticipant.findMany({
      where: { roomId: message.roomId },
      select: { userId: true },
    });

    const participantIds = participants.map(p => p.userId);

    this.clients.forEach(client => {
      if (participantIds.includes(client.userId) && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify({ type: 'message', data: message }));
      }
    });
  }

  async broadcastTyping(roomId: string, userId: number, isTyping: boolean) {
    const participants = await prisma.chatParticipant.findMany({
      where: { roomId, NOT: { userId } },
      select: { userId: true },
    });

    const participantIds = participants.map(p => p.userId);

    this.clients.forEach(client => {
      if (participantIds.includes(client.userId) && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify({
          type: 'typing',
          data: { userId, roomId, isTyping }
        }));
      }
    });
  }

  sendToUser(userId: number, event: string, data: any) {
    this.clients.forEach(client => {
      if (client.userId === userId && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify({ type: event, data }));
      }
    });
  }

  // Send notification events to specific users
  sendNotification(userId: number, notificationType: string, notificationData: any) {
    this.sendToUser(userId, 'notification', {
      type: notificationType,
      data: notificationData,
      timestamp: new Date().toISOString()
    });
  }

  broadcast(event: string, data: any) {
    const message = JSON.stringify({ type: event, data });
    this.clients.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
      }
    });
  }
}

// Export a singleton so you can import it anywhere
export const wsManager = new WebSocketManager();
