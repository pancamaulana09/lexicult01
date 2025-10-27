// services/chatService.ts
import { Message } from "../types";

export interface ChatResponse {
  output: string;
  success: boolean;
  error?: string;
}

export class ChatService {
  static async sendMessage(
    sessionId: string,
    messageText: string,
    userLevel: string
  ): Promise<ChatResponse> {
    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          action: "sendMessage",
          chatInput: `${messageText}\n\nContext: User is learning German at ${userLevel} level. Please respond in Indonesian with German examples, translations, and practical tips.`,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      
      return {
        output: data.output || "Entschuldigung, saya tidak menerima respons yang tepat. Silakan coba lagi.",
        success: true
      };

    } catch (error: any) {
      console.error("Send message error:", error);
      
      return {
        output: `⚠️ ${error.message || 'Entschuldigung, terjadi kesalahan. Bitte versuchen Sie es noch einmal. (Silakan coba lagi)'}`,
        success: false,
        error: error.message
      };
    }
  }

  static createUserMessage(text: string): Message {
    return {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date(),
    };
  }

  static createBotMessage(text: string, level: string, category: string = "Learning"): Message {
    return {
      id: `bot-${Date.now()}`,
      role: "bot",
      text,
      timestamp: new Date(),
      level,
      category,
      hasAudio: true
    };
  }

  static createErrorMessage(errorText: string): Message {
    return {
      id: `error-${Date.now()}`,
      role: "bot",
      text: errorText,
      timestamp: new Date(),
    };
  }
}