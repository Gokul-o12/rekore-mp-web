import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Listing } from "@/types";

interface CartStore {
  items: CartItem[];
  addItem: (listing: Listing) => void;
  removeItem: (listingId: string) => void;
  updateQuantity: (listingId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (listing) => {
        const existing = get().items.find((i) => i.listing.id === listing.id);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.listing.id === listing.id
                ? { ...i, quantity: i.quantity + 1 }
                : i,
            ),
          });
        } else {
          set({ items: [...get().items, { listing, quantity: 1 }] });
        }
      },

      removeItem: (listingId) => {
        set({ items: get().items.filter((i) => i.listing.id !== listingId) });
      },

      updateQuantity: (listingId, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i.listing.id !== listingId) });
        } else {
          set({
            items: get().items.map((i) =>
              i.listing.id === listingId ? { ...i, quantity } : i,
            ),
          });
        }
      },

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      totalPrice: () =>
        get().items.reduce((sum, i) => sum + i.listing.price * i.quantity, 0),
    }),
    { name: "rekore-cart" },
  ),
);
