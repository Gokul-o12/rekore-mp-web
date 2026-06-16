import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Heart,
  Share2,
  Package,
  MapPin,
  ShoppingCart,
  MessageCircle,
  AlertTriangle,
  Crown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toast } from "sonner";
import { listingsApi } from "@/api/listings.api";
import { ordersApi } from "@/api/orders.api";
import client from "@/api/client";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { useAppConfigStore } from "@/store/app-config.store";
import type { Listing } from "@/types";
import { cn } from "@/lib/utils"; // Utility for Tailwind class merging
import {
  formatMaterialName,
  formatDate,
  getConditionLabel,
  formatImageUrl,
  formatPrice,
} from "@/lib/helpers";
import { ShareModal } from "@/components/listing/ShareModal";

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const config = useAppConfigStore((s) => s.config);
  const webBuyNowDisabled = config?.webBuyNowDisabled;
  const addItem = useCartStore((s) => s.addItem);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlistStore();

  const [listing, setListing] = useState<Listing | null>(null);
  const isSellerElite = !!(listing?.sellerEliteVerified && config?.eliteSubscriptionEnabled);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [chatLoading, setChatLoading] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [isReporting, setIsReporting] = useState(false);

  const handleReportAd = () => {
    setIsReportModalOpen(true);
  };

  const submitReport = () => {
    if (!reportReason) {
      toast.error("Please select a reason for reporting");
      return;
    }
    setIsReporting(true);
    
    const newReport = {
      listingId: listing?.id || "101",
      listingTitle: listing?.title || "Flagged Product",
      listingCategory: formatMaterialName(listing?.wasteCategory || ""),
      listingPrice: listing?.price || 0,
      listingLocation: listing?.location || "Unknown Location",
      sellerId: listing?.sellerId || "12",
      sellerName: listing?.sellerName || "Hello H",
      sellerEmail: "helloh@rekore.com",
      reporterName: user?.fullName || "Active Buyer",
      reason: reportReason,
      description: reportDescription || "No additional description provided by reporter.",
    };

    client.post("/marketplace/reports", newReport)
      .then(() => {
        setIsReporting(false);
        setIsReportModalOpen(false);
        setReportReason("");
        setReportDescription("");
        toast.success("Listing reported successfully", {
          description: "Thank you for keeping the Rekore marketplace safe and credible!",
        });
      })
      .catch((err) => {
        console.error("Report save error:", err);
        setIsReporting(false);
        toast.error("Failed to submit report. Please try again.");
      });
  };

  const fetchListing = useCallback(async () => {
    if (!id) return;
    try {
      const res = await listingsApi.getById(id);
      if (res.success && res.data) setListing(res.data);
    } catch (e) {
      console.error("Fetch Listing Error:", e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchListing();
  }, [fetchListing]);

  const handleAddToCart = () => {
    if (listing) {
      addItem(listing);
      toast.success("Added to cart", {
        description: listing.title,
      });
    }
  };

  const handleChat = async () => {
    if (!listing) return;
    if (!user) {
      navigate(`/login?redirect=/listing/${listing.id}`);
      return;
    }

    setChatLoading(true);
    try {
      const existingOrders = await ordersApi.getSent({ page: 0, size: 50 });
      const existing = existingOrders.data?.content.find(o => o.listingId === listing.id);

      if (existing) {
        navigate(`/chat/${existing.id}`);
      } else {
        const res = await ordersApi.create({
          listingId: listing.id,
          message: `I'm interested in ${listing.title}`,
          offeredPrice: listing.price,
          contactPreference: "CHAT",
        });
        if (res.success && res.data) {
          navigate(`/chat/${res.data.id}`, {
            state: {
              name: res.data.sellerName,
              listingTitle: res.data.listingTitle,
              type: "buy"
            }
          });
        } else {
          toast.error("Failed to start chat");
        }
      }
    } catch (e) {
      console.error("Chat Initiation Error:", e);
      toast.error("An error occurred while starting the chat");
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-6 space-y-12">
          <Skeleton className="h-4 w-48 rounded-full" />
          <div className="grid gap-12 lg:grid-cols-2">
            <Skeleton className="aspect-square rounded-[48px]" />
            <div className="space-y-8">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-40 w-full rounded-[32px]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-3xl font-extrabold text-[#1A3124] mb-4">Material Not Found</h1>
        <p className="text-[#1A3124] mb-8 max-w-md">This listing might have been removed or is no longer available.</p>
        <Button onClick={() => navigate("/search")} className="rounded-full bg-[#1A3124] h-12 px-8 font-bold uppercase tracking-widest">Return to Marketplace</Button>
      </div>
    );
  }

  const isSaved = isInWishlist(listing.id);

  const handleToggleWishlist = () => {
    if (isSaved) {
      removeFromWishlist(listing.id);
      toast.success("Removed from wishlist");
    } else {
      addToWishlist(listing);
      toast.success("Saved to wishlist");
    }
  };

  return (
    <div className="min-h-screen bg-background text-[#1A3124] pb-24 pt-32 font-sans">
      <div className="mx-auto max-w-7xl px-6">
        <Breadcrumb className="mb-10">
          <BreadcrumbList className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40]">
            <BreadcrumbItem>
              <Link to="/" className="transition-colors hover:text-[#1A3124]">Home</Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <Link to="/search" className="transition-colors hover:text-[#1A3124]">Marketplace</Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            {listing.wasteCategory && (
              <>
                <BreadcrumbItem>
                  <Link 
                    to={`/search?category=${listing.wasteCategory}`} 
                    className="transition-colors hover:text-[#1A3124]"
                  >
                    {formatMaterialName(listing.wasteCategory)}
                  </Link>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem>
              <span className="text-[#1A3124] truncate max-w-[200px] block">{listing.title}</span>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Media Section */}
          <div className="space-y-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[48px] border border-[#4D8D40]/25 bg-[#F4F7EE]/60 shadow-2xl group">
              {listing.imageUrls?.[selectedImage] ? (
                <img
                  src={formatImageUrl(listing.imageUrls[selectedImage]) || undefined}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full flex items-center justify-center bg-[#F4F7EE]/60">
                  <Package className="h-20 w-20 text-stone-300" />
                </div>
              )}

              {/* Floating Wishlist & Share action buttons in the top-right corner */}
              <div className="absolute right-6 top-6 flex items-center gap-3 z-10">
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 border border-[#4D8D40]/30 text-[#1A3124] backdrop-blur-md shadow-lg transition-all active:scale-95 hover:bg-[#F4F7EE] hover:text-[#1A3124]"
                >
                  <Heart className={cn("h-5 w-5 transition-colors", isSaved ? "fill-rose-500 text-[#1A3124]" : "text-[#1A3124]")} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(true)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 border border-[#4D8D40]/30 text-[#1A3124] backdrop-blur-md shadow-lg transition-all active:scale-95 hover:bg-[#F4F7EE] hover:text-[#1A3124]"
                >
                  <Share2 className="h-5 w-5 text-[#1A3124]" />
                </button>
              </div>
            </div>
            {listing.imageUrls && listing.imageUrls.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {listing.imageUrls.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={cn(
                      "h-24 w-24 rounded-2xl overflow-hidden border-2 transition-all shrink-0",
                      selectedImage === i ? "border-emerald-600 shadow-lg" : "border-[#4D8D40] opacity-60 hover:opacity-100"
                    )}
                  >
                    <img src={formatImageUrl(url) || undefined} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="space-y-10">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="bg-[#F4F7EE] text-[#1A3124] border-emerald-100 rounded-full px-4 py-1 text-[10px] font-bold uppercase tracking-widest hover:bg-[#F4F7EE]/80">
                  {formatMaterialName(listing.wasteCategory)}
                </Badge>
                <Badge variant="outline" className="rounded-full px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-[#1A3124] border-[#4D8D40]">
                  {getConditionLabel(listing.condition)}
                </Badge>
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1A3124] tracking-tight leading-tight">
                {listing.title}
              </h1>
              <div className="flex items-center gap-4 text-[#1A3124] text-sm font-medium">
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#1A3124]" />
                  {listing.location}
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span>Listed {formatDate(listing.createdAt)}</span>
              </div>
            </div>

            <div className="p-8 rounded-[40px] bg-[#F9FBF7] border border-[#4D8D40]/30 shadow-2xl shadow-slate-200/40 space-y-8">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40] mb-1">Market Value</p>
                  <p className="text-4xl font-extrabold text-[#1A3124] tracking-tighter">{formatPrice(listing.price)}</p>
                </div>
                {listing.negotiable && (
                  <Badge className="bg-amber-50 text-amber-700 border-amber-100 font-bold uppercase tracking-widest text-[9px] px-3 py-1">Negotiable Offer</Badge>
                )}
              </div>

              <div className={cn("grid gap-3", webBuyNowDisabled ? "grid-cols-2 sm:grid-cols-2" : "grid-cols-3 sm:grid-cols-3")}>
                {!webBuyNowDisabled && (
                  <Button
                    onClick={() => {
                      if (!user) {
                        navigate(`/login?redirect=/listing/${listing.id}`);
                        return;
                      }
                      navigate("/checkout", { state: { listing } });
                    }}
                    className="h-14 rounded-2xl bg-[#1A3124] hover:bg-[#1A3124]/90 font-bold text-white text-[10px] sm:text-xs tracking-wider uppercase shadow-xl transition-all active:scale-95"
                  >
                    Buy Now
                  </Button>
                )}
                <Button
                  onClick={handleAddToCart}
                  className="h-14 rounded-2xl bg-[#1A3124] hover:bg-[#1A3124]/90 font-bold text-white text-[10px] sm:text-xs tracking-wider uppercase shadow-xl transition-all active:scale-95"
                >
                  <ShoppingCart className="mr-1.5 h-3.5 w-3.5 text-white" />
                  Add to Cart
                </Button>
                <Button
                  onClick={handleChat}
                  disabled={chatLoading}
                  variant="outline"
                  className="h-14 rounded-2xl border-[#4D8D40]/30 text-[#1A3124] hover:bg-[#F4F7EE] bg-white font-bold text-[10px] sm:text-xs tracking-wider uppercase transition-all active:scale-95"
                >
                  <MessageCircle className="mr-1.5 h-3.5 w-3.5" />
                  Chat
                </Button>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <button
                  onClick={handleToggleWishlist}
                  className={cn(
                    "flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all",
                    isSaved ? "text-[#4D8D40]" : "text-[#4D8D40] hover:text-[#4D8D40]"
                  )}
                >
                  <Heart className={cn("h-4 w-4", isSaved && "fill-current")} />
                  {isSaved ? "Saved to favorites" : "Add to favorites"}
                </button>
                <button 
                  onClick={() => setIsShareModalOpen(true)}
                  className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#4D8D40] hover:text-[#1A3124] transition-all"
                >
                  <Share2 className="h-4 w-4" />
                  Share Batch Details
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-[#4D8D40] pb-3">
                <h3 className="text-lg font-bold text-[#1A3124]">Material Description</h3>
                <button
                  onClick={handleReportAd}
                  className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-[#1A3124] hover:text-rose-700 transition-all hover:scale-[1.02] active:scale-95"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Report Listing
                </button>
              </div>
              {listing.description && (
                <p className="text-[#1A3124] leading-relaxed font-medium">
                  {listing.description}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 pt-6">
              <div className="p-6 rounded-3xl bg-[#F9FBF7] border border-[#4D8D40]/30">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40] mb-2">Weight / Quantity</p>
                <p className="text-xl font-bold text-[#1A3124]">{listing.weight} {listing.weightUnit || "Units"}</p>
              </div>
              <div className="p-6 rounded-3xl bg-[#F9FBF7] border border-[#4D8D40]/30">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40] mb-2">Verified Supplier</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xl font-bold text-[#1A3124]">{listing.sellerName || "Verified Partner"}</p>
                  {isSellerElite && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-[0.15em] text-white shadow-sm">
                      <Crown className="h-2.5 w-2.5" /> Elite
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        listing={{ id: listing.id, title: listing.title, price: listing.price }}
      />

      {isReportModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-[32px] bg-white p-8 border border-[#4D8D40]/25 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-[#1A3124] mb-4">
              <AlertTriangle className="h-6 w-6 animate-pulse" />
              <h3 className="text-xl font-extrabold text-[#1A3124]">Report Listing</h3>
            </div>
            <p className="text-xs font-semibold text-[#1A3124] mb-6 leading-relaxed">
              Help us keep the Rekore marketplace safe and credible. Why are you reporting this listing?
            </p>
            
            <div className="space-y-3 mb-6">
              {[
                "Not credible / Incorrect information",
                "Spam or misleading content",
                "Duplicate listing",
                "Expired / Already sold",
                "Inappropriate behavior or content"
              ].map((reason) => (
                <label 
                  key={reason}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all active:scale-[0.98] select-none",
                    reportReason === reason 
                      ? "border-rose-200 bg-rose-50/40 text-[#1A3124] font-bold" 
                      : "border-[#4D8D40]/25 hover:border-[#4D8D40] text-[#1A3124] font-semibold"
                  )}
                >
                  <input 
                    type="radio" 
                    name="reportReason" 
                    value={reason} 
                    checked={reportReason === reason}
                    onChange={() => setReportReason(reason)}
                    className="h-4 w-4 accent-rose-500"
                  />
                  <span className="text-xs">{reason}</span>
                </label>
              ))}
            </div>

            <div className="space-y-2 mb-6">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40]">
                Additional Details (Optional)
              </label>
              <textarea
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Describe why this listing is not credible..."
                className="w-full h-20 rounded-2xl border border-[#4D8D40]/25 p-3 text-xs font-semibold text-[#1A3124] placeholder:text-[#4D8D40] focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400/50 bg-stone-50 transition-all resize-none"
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsReportModalOpen(false);
                  setReportReason("");
                }}
                className="flex-1 h-12 rounded-full text-xs font-bold uppercase tracking-widest border-[#4D8D40]/30 text-[#1A3124] hover:bg-[#F4F7EE] transition-all active:scale-95"
              >
                Cancel
              </Button>
              <Button
                onClick={submitReport}
                disabled={isReporting}
                className="flex-1 h-12 rounded-full text-xs font-bold uppercase tracking-widest bg-[#4D8D40] hover:bg-rose-700 text-white shadow-lg shadow-rose-200/50 transition-all active:scale-95"
              >
                {isReporting ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
