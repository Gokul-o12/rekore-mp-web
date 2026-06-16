import client from "./client";
import type { ApiResponse, Order, PageResponse } from "@/types";

const MODULE = "/marketplace";

export const ordersApi = {
  getReceived: (params: { page?: number; size?: number }) =>
    client
      .get<ApiResponse<PageResponse<Order>>>(`${MODULE}/orders/received`, {
        params,
      })
      .then((r) => r.data),

  getSent: (params: { page?: number; size?: number }) =>
    client
      .get<ApiResponse<PageResponse<Order>>>(`${MODULE}/orders/sent`, {
        params,
      })
      .then((r) => r.data),

  getById: (id: string) =>
    client
      .get<ApiResponse<Order>>(`${MODULE}/orders/${id}`)
      .then((r) => r.data),

  create: (data: {
    listingId: string;
    message: string;
    offeredPrice?: number;
    contactPreference: string;
  }) =>
    client
      .post<ApiResponse<Order>>(`${MODULE}/orders`, data)
      .then((r) => r.data),

  updateStatus: (id: string, status: string, sellerNote?: string) =>
    client
      .patch<ApiResponse<Order>>(`${MODULE}/orders/${id}/status`, {
        status,
        sellerNote,
      })
      .then((r) => r.data),

  getUnreadCount: () =>
    client
      .get<ApiResponse<number>>(`${MODULE}/orders/unread-count`)
      .then((r) => r.data),
};
