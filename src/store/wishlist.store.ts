import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Listing } from "@/types";

interface WishlistState {
  items: Listing[];
  addToWishlist: (listing: Listing) => void;
  removeFromWishlist: (listingId: string) => void;
  isInWishlist: (listingId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      addToWishlist: (listing) => {
        const { items } = get();
        if (!items.find((item) => item.id === listing.id)) {
          set({ items: [...items, listing] });
        }
      },
      removeFromWishlist: (listingId: string) => {
        set({ items: get().items.filter((item) => String(item.id) !== String(listingId)) });
      },
      isInWishlist: (listingId: string) => {
        return get().items.some((item) => String(item.id) === String(listingId));
      },
      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "marketplace-wishlist",
    }
  )
);
