import client from "./client";
import type { ApiResponse } from "@/types";

export interface Message {
  id: number;
  content: string;
  senderId: number;
  orderId: number;
  createdAt: string;
}

export const messagesApi = {
  getMessages: (orderId: string) =>
    client
      .get<ApiResponse<Message[]>>(`/marketplace/orders/${orderId}/messages`)
      .then((r) => r.data),

  sendMessage: (orderId: string, content: string) =>
    client
      .post<ApiResponse<Message>>(`/marketplace/orders/${orderId}/messages`, { content })
      .then((r) => r.data),
};
