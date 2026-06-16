import { Link } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ListingCard } from "@/components/listing/ListingCard";
import { useWishlistStore } from "@/store/wishlist.store";
import { cn } from "@/lib/utils";
import { EcoHeartIcon } from "@/components/shared/CustomIcons";

export default function WishlistPage() {
  const { items, removeFromWishlist, clearWishlist } = useWishlistStore();

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-[#4D8D40]/10">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black text-[#1A3124] tracking-tight">My Wishlist</h1>
              <p className="text-[#1A3124] font-medium mt-2">Materials you&apos;ve saved for later</p>
            </div>
            
            {items.length > 0 && (
              <Button 
                variant="outline" 
                onClick={clearWishlist}
                className="rounded-full border-[#4D8D40] text-[#1A3124] hover:text-[#1A3124] hover:bg-rose-50 hover:border-rose-100 transition-all"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear Wishlist
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        {items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((listing) => (
              <div key={listing.id} className="relative group">
                <ListingCard listing={listing} />
                <Button
                  size="icon"
                  variant="destructive"
                  className="absolute top-4 right-4 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  onClick={() => removeFromWishlist(listing.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-[#F9FBF7] rounded-[40px] border border-[#4D8D40]/30 shadow-sm">
            <div className="h-40 w-40 bg-transparent flex items-center justify-center mx-auto mb-2">
              <EcoHeartIcon className="h-32 w-32 drop-shadow-sm" />
            </div>
            <h2 className="text-3xl font-bold text-[#1A3124] tracking-tight">Your wishlist is empty</h2>
            <p className="text-[#1A3124] mt-2 mb-10 max-w-xs mx-auto font-medium">
              Start exploring the circular marketplace and save materials you&apos;re interested in.
            </p>
            <Link 
              to="/search" 
              className={cn(
                buttonVariants({ variant: "default" }),
                "rounded-full bg-[#1A3124] hover:bg-[#1A3124] text-white shadow-md shadow-[#1A3124]/10 transition-all active:scale-95 px-10 h-14 text-[11px] font-bold uppercase tracking-[0.15em] flex items-center justify-center mx-auto w-fit"
              )}
            >
              Explore Materials
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
