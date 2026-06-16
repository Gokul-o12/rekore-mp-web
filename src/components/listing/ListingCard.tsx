import { useState } from "react";
import { ArrowUpRight, Clock3, MapPin, Package, Share2, User, Crown } from "lucide-react";
import { Link } from "react-router-dom";
import { formatImageUrl, formatMaterialName, formatPrice, getTimeAgo } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import type { Listing } from "@/types";
import { ShareModal } from "./ShareModal";
import { useAppConfigStore } from "@/store/app-config.store";

interface ListingCardProps {
  listing: Listing;
  className?: string;
  variant?: "vertical" | "horizontal";
}

export function ListingCard({
  listing,
  className,
  variant = "vertical",
}: ListingCardProps) {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const config = useAppConfigStore((s) => s.config);
  const eliteEnabled = config?.eliteSubscriptionEnabled;
  const isElite = !!(listing.sellerEliteVerified && eliteEnabled);
  
  const primaryImage = listing.imageUrls?.[0];
  const categoryLabel = formatMaterialName(listing.wasteCategory);
  const sellerLabel = listing.sellerName || "Verified supplier";
  const listingHref = `/listing/${listing.id}`;

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsShareModalOpen(true);
  };

  return (
    <>
      <article
        className={cn(
          "group h-full overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_20px_50px_-20px_rgba(26, 49, 36,0.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-25px_rgba(26, 49, 36,0.15)]",
          className,
        )}
      >
        <Link className={cn("flex h-full", variant === "horizontal" ? "flex-col md:flex-row" : "flex-col")} to={listingHref}>
          <div className={cn("relative overflow-hidden bg-gray-50 border-b border-gray-100", variant === "horizontal" ? "w-full md:w-[280px] min-h-[260px]" : "aspect-[4/4.2]")}>
            <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/95 px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-[#1A3124] backdrop-blur border border-gray-200 shadow-sm">
                {categoryLabel}
              </span>
              {listing.negotiable && (
                <span className="rounded-full bg-[#1A3124] px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white shadow-sm">
                  Negotiable
                </span>
              )}
              {isElite && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.15em] text-white shadow-md">
                  <Crown className="h-2.5 w-2.5" /> Elite
                </span>
              )}
            </div>

            <button
              onClick={handleShare}
              className="absolute right-4 top-4 z-10 h-9 w-9 rounded-full bg-white/95 text-[#1A3124] backdrop-blur border border-gray-200 shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-[#1A3124] hover:text-white"
              title="Share Listing"
            >
              <Share2 className="h-4 w-4" />
            </button>

            {primaryImage ? (
              <img
                alt={listing.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
                src={formatImageUrl(primaryImage) || undefined}
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Package className="h-16 w-16 text-gray-300" />
              </div>
            )}
          </div>

          {/* Text Content Wrapper */}
          <div className="flex flex-1 flex-col h-full">
            
            {/* Top Section (Title, Seller, Time) - Now White */}
            <div className="flex flex-col gap-5 p-6 pb-6 bg-white">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#4D8D40]">
                  <span className="inline-flex items-center gap-1.5 text-[#4D8D40] bg-slate-100 px-2.5 py-1 rounded-full font-black">
                    <User className="h-3 w-3" />
                    Posted by: {sellerLabel}
                  </span>
                  {isElite && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.1em] text-amber-700">
                      <Crown className="h-2.5 w-2.5 fill-amber-500/20" /> Elite Seller
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 font-bold text-gray-500">
                    <Clock3 className="h-3 w-3" />
                    {getTimeAgo(listing.createdAt)}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="line-clamp-2 font-black text-lg leading-[1.2] text-[#1A3124] transition-colors group-hover:text-[#1A3124] tracking-tight">
                    {listing.title}
                  </h3>
                  {listing.description && (
                    <p className="line-clamp-2 text-[11px] leading-relaxed text-gray-600 font-medium">
                      {listing.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Two-Tone Section (Price, Analyze, Location) - Solid Dark Green */}
            <div className="mt-auto space-y-4 bg-[#4D8D40] p-6 transition-colors duration-300">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#E5EDC4]/80 mb-0.5">Market Value</p>
                  <p className="font-bold text-2xl text-white tracking-tighter">{formatPrice(listing.price)}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white group-hover:underline transition-all">
                  Analyze
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#E5EDC4]">
                  <MapPin className="h-3 w-3 text-white" />
                  <span className="truncate">{listing.location}</span>
                </div>
              </div>
            </div>

          </div>
        </Link>
      </article>

      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        listing={{ id: listing.id, title: listing.title, price: listing.price }}
      />
    </>
  );
}