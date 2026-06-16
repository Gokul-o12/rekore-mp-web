import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShoppingCart, ShieldCheck, CheckCircle2, Phone, Mail, User, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { useAppConfigStore } from "@/store/app-config.store";
import { formatPrice, formatMaterialName, formatImageUrl } from "@/lib/helpers";
import { EcoCartIcon } from "@/components/shared/CustomIcons";

export default function CartPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { items, removeItem, totalPrice } = useCartStore();
  const config = useAppConfigStore((s) => s.config);
  const webBuyNowDisabled = config?.webBuyNowDisabled;

  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white px-4">
        <div className="max-w-4xl w-full">
           <div className="bg-[#F9FBF7] p-12 rounded-3xl shadow-[0_20px_50px_-20px_rgba(26, 49, 36,0.1)] border border-[#4D8D40]/10 flex flex-col md:flex-row gap-12 items-center">
              <div className="w-64 h-64 flex items-center justify-center bg-white rounded-2xl border border-[#4D8D40] shadow-inner p-4">
                <EcoCartIcon className="h-40 w-40 drop-shadow-sm" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-6">
                <div>
                  <h1 className="text-4xl font-black text-[#1A3124] tracking-tight">Your Rekore Cart is empty.</h1>
                  <p className="text-[#1A3124] mt-3 font-medium text-lg leading-relaxed">Your shopping cart lives to serve. Give it purpose — fill it with verified materials, factory scrap, or sustainable industrial Products.</p>
                </div>
                <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                  <Button size="lg" className="h-14 px-8 rounded-2xl bg-[#1A3124] text-white font-black uppercase tracking-widest hover:bg-[#1A3124] shadow-xl transition-all" onClick={() => navigate("/search")}>
                    Shop Materials Now
                  </Button>
                  {!user && (
                    <Button size="lg" variant="outline" className="h-14 px-8 rounded-2xl border-2 border-[#4D8D40] text-[#1A3124] font-black uppercase tracking-widest hover:bg-[#F4F7EE] transition-all" onClick={() => navigate("/login")}>
                      Sign in to your account
                    </Button>
                  )}
                </div>
              </div>
           </div>
        </div>
      </div>
    );
  }

  const subtotal = totalPrice();

  return (
    <div className="min-h-screen bg-white text-[#1A3124]">
      {/* Breadcrumb */}
      <div className="bg-white/80 backdrop-blur-md border-b shadow-sm sticky top-[73px] z-10">
        <div className="mx-auto max-w-[1440px] px-4 py-3 lg:px-6">
          <Breadcrumb>
            <BreadcrumbList className="text-[10px] font-black uppercase tracking-widest">
              <BreadcrumbItem>
                <BreadcrumbLink href="/" className="text-[#4D8D40] hover:text-[#1A3124]">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <span className="text-[#1A3124]">Shopping Cart</span>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-2 sm:px-4 lg:px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          
          {/* Main Cart Section (Left) */}
          <div className="flex-1 w-full space-y-8">
            <div className="bg-[#F9FBF7] p-8 shadow-[0_20px_50px_-20px_rgba(26, 49, 36,0.1)] border border-[#4D8D40]/10 rounded-3xl">
              <div className="flex items-baseline justify-between border-b border-[#4D8D40] pb-6 mb-8">
                <h1 className="text-3xl font-black text-[#1A3124] tracking-tight">Shopping Cart</h1>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#4D8D40] hidden sm:block">Item Price</span>
              </div>

              <div className="divide-y divide-[#4D8D40] divide-[#4D8D40]">
                {items.map((item) => (
                  <div key={item.listing.id} className="py-8 flex flex-col sm:flex-row gap-8 first:pt-0">
                    {/* Image Area */}
                    <div 
                      className="w-full sm:w-48 aspect-square bg-white rounded-2xl border border-[#4D8D40] p-4 flex items-center justify-center cursor-pointer group shadow-sm transition-all hover:shadow-md"
                      onClick={() => navigate(`/listing/${item.listing.id}`)}
                    >
                      {item.listing.imageUrls?.[0] ? (
                        <img 
                          src={formatImageUrl(item.listing.imageUrls[0]) || undefined} 
                          className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform" 
                        />
                      ) : (
                        <ShoppingCart className="h-16 w-16 text-stone-200" />
                      )}
                    </div>

                    {/* Details Area */}
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="flex justify-between items-start gap-4 mb-2">
                        <Link 
                          to={`/listing/${item.listing.id}`}
                          className="text-xl font-black text-[#1A3124] hover:text-[#1A3124] transition-colors line-clamp-2 leading-tight tracking-tight"
                        >
                          {item.listing.title}
                        </Link>
                        <span className="text-xl font-black text-[#1A3124] hidden sm:block whitespace-nowrap">
                          {formatPrice(item.listing.price)}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-4">
                        <Badge className="bg-[#F4F7EE] text-[#1A3124] border-[#4D8D40] rounded-full px-3 py-0.5 text-[9px] font-black uppercase tracking-widest">In stock</Badge>
                        <span className="text-stone-200">|</span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#4D8D40]">Verified Material</span>
                      </div>
                      
                      <div className="text-[10px] font-black uppercase tracking-widest space-y-2 text-[#4D8D40] mb-6">
                        <p>Category: <span className="text-[#1A3124]">{formatMaterialName(item.listing.wasteCategory)}</span></p>
                        <p>Supplier: <span className="text-[#1A3124] hover:underline cursor-pointer">{item.listing.sellerName || "Verified Factory"}</span></p>
                      </div>

                      <div className="flex flex-wrap items-center gap-6">
                        <div className="flex items-center gap-4">
                          <button 
                            className="text-[10px] font-black uppercase tracking-widest text-[#1A3124] hover:underline"
                            onClick={() => removeItem(item.listing.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#4D8D40] pt-8 mt-8 flex justify-end">
                <p className="text-2xl font-medium text-[#1A3124]">
                  Subtotal ({items.length} items): <span className="font-black text-[#1A3124] ml-2">{formatPrice(subtotal)}</span>
                </p>
              </div>
            </div>

            <div className="bg-[#F9FBF7] p-8 rounded-3xl border border-[#4D8D40]/5">
               <h3 className="text-[11px] font-black uppercase tracking-widest text-[#4D8D40] mb-4">Trade Transparency</h3>
               <p className="text-sm text-[#1A3124] leading-relaxed font-medium">The price and availability of items at Rekore.in are subject to real-time market changes. Your cart reflects the most recent trade value of each listing. Procurement teams are encouraged to finalize orders promptly to secure live inventory.</p>
            </div>
          </div>

          {/* Right Sidebar (Checkout) */}
          <aside className="w-full lg:w-[400px] space-y-6 lg:sticky lg:top-[132px]">
            <Card className="rounded-3xl border border-[#4D8D40]/10 shadow-[0_20px_50px_-20px_rgba(26, 49, 36,0.1)] overflow-hidden bg-[#F9FBF7]">
              <CardContent className="p-8">
                <div className="flex items-start gap-4 mb-8 bg-white p-4 rounded-2xl border border-emerald-100">
                   <div className="mt-1">
                      <div className="h-5 w-5 rounded-full bg-[#1A3124] flex items-center justify-center shadow-sm">
                        <CheckCircle2 className="h-3 w-3 text-white" />
                      </div>
                   </div>
                   <div className="text-[11px] font-black uppercase tracking-widest">
                      <p className="text-[#1A3124]">Eligible for FREE Logistics.</p>
                      <p className="text-[#1A3124]/60 mt-1">Verified enterprise trade.</p>
                   </div>
                </div>

                <div className="mb-8 space-y-2">
                  <p className="text-[11px] font-black uppercase tracking-widest text-[#4D8D40]">Total Settlement Value</p>
                  <p className="text-4xl font-black text-[#1A3124] tracking-tighter">{formatPrice(subtotal)}</p>
                  <div className="flex items-center gap-3 pt-4">
                    <input type="checkbox" id="gift" className="h-4 w-4 rounded-md border-[#4D8D40]/20 text-[#1A3124] focus:ring-[#1A3124]" />
                    <label htmlFor="gift" className="text-[11px] font-black uppercase tracking-widest text-[#1A3124] cursor-pointer">This order includes verified documentation</label>
                  </div>
                </div>

                {webBuyNowDisabled ? (
                  <Button 
                    className="w-full h-16 bg-[#1A3124] text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:bg-[#1A3124] transition-all active:scale-[0.98]"
                    onClick={() => setIsContactModalOpen(true)}
                  >
                    Contact Seller
                  </Button>
                ) : (
                  <Button 
                    className="w-full h-16 bg-[#1A3124] text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:bg-[#1A3124] transition-all active:scale-[0.98]"
                    onClick={() => user ? navigate("/checkout", { state: { listing: items[0].listing } }) : navigate("/login?redirect=cart")}
                  >
                    Proceed to Checkout
                  </Button>
                )}

                <div className="mt-8 pt-8 border-t border-[#4D8D40]">
                   <div className="flex items-center gap-3 text-[#4D8D40]">
                      <ShieldCheck className="h-5 w-5" />
                      <p className="text-[10px] font-black uppercase tracking-widest">Secure Enterprise Transaction</p>
                   </div>
                </div>
              </CardContent>
            </Card>

            <div className="bg-[#1A3124] p-8 rounded-3xl text-white shadow-2xl">
               <h3 className="text-xl font-black text-white tracking-tight mb-2">New Arrivals</h3>
               <p className="text-[11px] font-black uppercase tracking-widest text-white/60 mb-6">Verified scrap added today.</p>
               <Button variant="outline" className="w-full h-12 border-2 border-white/20 bg-white/10 text-white font-black uppercase tracking-widest text-[10px] hover:bg-white hover:text-[#1A3124] transition-all" onClick={() => navigate("/search")}>
                 Continue Sourcing
               </Button>
            </div>
          </aside>

        </div>
      </div>

      {/* Contact Seller Premium Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-md transition-opacity">
          <div 
            className="relative w-full max-w-lg bg-[#F9FBF7] rounded-[32px] p-8 shadow-2xl border border-[#4D8D40]/15 overflow-hidden animate-in fade-in zoom-in-95 duration-250 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Close Button */}
            <button 
              onClick={() => setIsContactModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-white text-[#4D8D40] hover:text-[#1A3124] transition-all hover:scale-105 active:scale-95"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="mb-6 space-y-2">
              <div className="inline-flex p-3 rounded-2xl bg-white text-[#1A3124] border border-emerald-100 shadow-sm">
                <ShoppingCart className="h-6 w-6 animate-pulse" />
              </div>
              <h2 className="text-2xl font-black text-[#1A3124] tracking-tight">Contact Verified Sellers</h2>
              <p className="text-xs font-medium text-[#1A3124] leading-relaxed">
                Connect directly with our audited partner enterprises to negotiate freight rates, verify batch documentation, and complete logistics settlement.
              </p>
            </div>

            {/* Sellers List */}
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
              {Array.from(new Map(items.map(item => [item.listing.sellerId, item.listing])).values()).map((listing) => {
                const phone = listing.sellerPhone || listing.contactPhone || "Not specified";
                const email = listing.contactEmail || "Not specified";
                const name = listing.sellerName || "Rekore Audited Enterprise Partner";

                return (
                  <div key={listing.id} className="p-5 rounded-2xl bg-white border border-[#4D8D40] hover:border-[#4D8D40]/20 transition-all space-y-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-xl bg-white border border-[#4D8D40] shadow-sm text-[#1A3124]">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-[#1A3124]">{name}</h4>
                        <p className="text-[10px] text-[#4D8D40] font-bold uppercase tracking-widest mt-1 flex items-center gap-1">
                          <MapPin className="h-3 w-3 inline text-[#1A3124]" />
                          {listing.location || "Default Location"}
                        </p>
                        <p className="text-[10px] text-[#1A3124] font-extrabold uppercase mt-1 bg-white border border-emerald-100 rounded-full px-2.5 py-0.5 inline-block">
                          {listing.title}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <a 
                        href={`tel:${phone}`}
                        className="flex items-center justify-center gap-2 h-11 bg-white hover:bg-white text-[#1A3124] font-black uppercase tracking-widest text-[10px] rounded-xl border border-[#4D8D40] shadow-sm hover:border-[#4D8D40]/20 transition-all active:scale-95"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call Seller
                      </a>
                      <a 
                        href={`mailto:${email}`}
                        className="flex items-center justify-center gap-2 h-11 bg-[#1A3124] hover:bg-[#1A3124] text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-md transition-all active:scale-95"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Email Seller
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom info */}
            <div className="mt-6 pt-5 border-t border-[#4D8D40] flex items-center gap-3 text-[#4D8D40]">
              <ShieldCheck className="h-4 w-4 text-[#4D8D40]" />
              <p className="text-[9px] font-black uppercase tracking-widest text-[#4D8D40]">
                Guaranteed safe, encrypted verification under Rekore trade protection guidelines.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
