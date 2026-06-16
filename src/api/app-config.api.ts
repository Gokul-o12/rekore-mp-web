import client from "./client";

export interface AppConfig {
  id: string;
  webBuyNowDisabled: boolean;
  mobileBuyNowDisabled: boolean;
  eliteSubscriptionEnabled: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface TwmfEvent {
  title: string;
  url: string;
  type: string;
}

export const appConfigApi = {
  getActive: async (): Promise<AppConfig> => {
    const response = await client.get<{ data: AppConfig }>("/marketplace/app-config/active");
    return response.data.data;
  },
  getTwmfEvents: async (): Promise<TwmfEvent[]> => {
    const response = await client.get<{ data: TwmfEvent[] }>("/marketplace/app-config/twmf-events");
    return response.data.data;
  },
};

