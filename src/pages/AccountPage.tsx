import { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  Package, 
  LogOut, 
  ShieldCheck, 
  MapPin, 
  LayoutDashboard,
  User as UserIcon,
  TrendingUp,
  History as HistoryIcon,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Mail,
  Phone,
  Crown,
  X,
  Sparkles,
  Pencil
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Breadcrumb, 
  BreadcrumbItem, 
  BreadcrumbLink, 
  BreadcrumbList, 
  BreadcrumbSeparator 
} from "@/components/ui/breadcrumb";
import { useAuthStore } from "@/store/auth.store";
import { useAppConfigStore } from "@/store/app-config.store";
import { listingsApi } from "@/api/listings.api";
import { ordersApi } from "@/api/orders.api";
import type { Listing, Order } from "@/types";
import { formatPrice, formatMaterialName, formatDate, formatImageUrl } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import { authApi } from "@/api/auth.api";
import { toast } from "sonner";

export default function AccountPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s: any) => s.user);
  const setUser = useAuthStore((s: any) => s.setUser);
  const clearUser = useAuthStore((s: any) => s.clearUser);
  const config = useAppConfigStore((s) => s.config);
  const eliteEnabled = !!(config?.eliteSubscriptionEnabled && user?.eliteVerified);
  
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [sentOrders, setSentOrders] = useState<Order[]>([]);
  const [receivedOrders, setReceivedOrders] = useState<Order[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [shippingAddress, setShippingAddress] = useState<any>(() => {
    try {
      const saved = localStorage.getItem("default_shipping_inputs");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Profile editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editFirstName, setEditFirstName] = useState(user?.firstName || "");
  const [editLastName, setEditLastName] = useState(user?.lastName || "");
  const [editPhone, setEditPhone] = useState(user?.phone || "");
  const [editEmail, setEditEmail] = useState(user?.email || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const handleSaveProfile = async () => {
    if (!user?.email) return;
    
    // Perform client-side validation
    if (editEmail !== user.email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail)) {
        toast.error("Invalid email format");
        return;
      }
      const domain = editEmail.trim().toLowerCase().split("@")[1];
      const blacklisted = ["yopmail.com", "mailinator.com", "tempmail.com", "dispostable.com"];
      if (blacklisted.includes(domain)) {
        toast.error("Disposable email domains are not allowed.");
        return;
      }
    }
    
    if (editPhone !== user.phone) {
      const cleaned = editPhone.replace(/\D/g, "");
      if (cleaned.length !== 10) {
        toast.error("Phone number must contain exactly 10 digits.");
        return;
      }
    }

    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({
        email: editEmail,
        firstName: editFirstName,
        lastName: editLastName,
        phone: editPhone,
        otp: "",
      } as any);

      if (res.success && res.data) {
        setUser(res.data);
        setIsEditing(false);
        toast.success("Profile updated successfully!");
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || "";
      toast.error(msg || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    setEditFirstName(user?.firstName || "");
    setEditLastName(user?.lastName || "");
    setEditPhone(user?.phone || "");
    setEditEmail(user?.email || "");
    setIsEditing(false);
  };

  // Derive active tab from hash
  const activeTab = useMemo(() => {
    const hash = location.hash.replace("#", "");
    return ["dashboard", "listings", "orders", "profile"].includes(hash) ? hash : "dashboard";
  }, [location.hash]);

  // Mock Dashboard Data for Graphical representation
  const stats = useMemo(() => {
    const soldListings = myListings.filter((l: Listing) => l.status === "SOLD").length;
    const activeListings = myListings.filter((l: Listing) => l.status !== "SOLD").length;
    const totalBuyValue = sentOrders.reduce((acc: number, o: Order) => acc + (o.offeredPrice || 0), 0);
    const totalSellValue = receivedOrders.filter((o: Order) => o.status === "ACCEPTED" || o.status === "COMPLETED").reduce((acc: number, o: Order) => acc + (o.offeredPrice || 0), 0);
    
    return {
      soldListings,
      activeListings,
      totalBuyValue,
      totalSellValue,
      buyCount: sentOrders.length,
      sellCount: receivedOrders.length
    };
  }, [myListings, sentOrders, receivedOrders]);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    
    listingsApi.getMyListings({ page: 0, size: 50 })
      .then((r: any) => { if (r.success && r.data) setMyListings(r.data.content); })
      .finally(() => setLoadingListings(false));
      
    Promise.all([
      ordersApi.getSent({ page: 0, size: 50 }), 
      ordersApi.getReceived({ page: 0, size: 50 })
    ]).then(([s, r]: [any, any]) => {
      if (s.success && s.data) setSentOrders(s.data.content);
      if (r.success && r.data) setReceivedOrders(r.data.content);
    }).finally(() => setLoadingOrders(false));

    if (user.email) {
      // Sync elite status in real-time from backend
      authApi.getMe(user.email)
        .then((res: any) => {
          if (res.success && res.data) {
            setUser({ ...user, eliteVerified: res.data.eliteVerified });
          }
        })
        .catch(() => {});

      authApi.getAddress(user.email)
        .then((res: any) => {
          if (res.success && res.data && res.data.fullName) {
            const fetchedAddress = {
              fullName: res.data.fullName || "",
              email: res.data.email || user.email || "",
              phone: res.data.phone || "",
              address: res.data.address || "",
              city: res.data.city || "",
              state: res.data.state || "",
              zipCode: res.data.zipCode || "",
            };
            localStorage.setItem("default_shipping_inputs", JSON.stringify(fetchedAddress));
            setShippingAddress(fetchedAddress);
          }
        })
        .catch(err => console.error("Error syncing address from DB:", err));
    }
  }, [user, navigate]);

  if (!user) return null;

  const statusColor = (s: string) => {
    const m: Record<string, string> = { 
      PENDING: "bg-yellow-100 text-yellow-700", 
      ACCEPTED: "bg-emerald-100 text-emerald-700", 
      REJECTED: "bg-red-100 text-red-700", 
      COMPLETED: "bg-blue-100 text-blue-700" 
    };
    return m[s] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-20">
      {/* Header / Breadcrumb */}
      <div className="bg-white/40 backdrop-blur-md border-b border-[#406550]/5 sticky top-[73px] z-40">
        <div className="mx-auto max-w-[1400px] px-6 py-3">
          <Breadcrumb>
            <BreadcrumbList className="text-[9px] font-black uppercase tracking-[0.2em]">
              <BreadcrumbItem><BreadcrumbLink href="/" className="text-stone-400 hover:text-[#406550]">Marketplace</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator className="text-stone-300" />
              <BreadcrumbItem><span className="text-[#406550]">User Portal</span></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
          <div className="space-y-1">
            <h1 className="text-5xl font-black text-[#406550] tracking-tighter">Your Trade Portal</h1>
            <p className="text-stone-500 font-medium text-lg">Hello, {user.firstName}. Manage your material inventory and trade movements.</p>
          </div>
          <Button 
            variant="ghost" 
            className="w-fit flex items-center gap-3 bg-[#4D8D40]/10 text-[#4D8D40] font-black uppercase tracking-widest text-[10px] h-12 px-8 rounded-2xl hover:bg-[#4D8D40]/20 hover:text-[#4D8D40]/90 transition-all shadow-sm"
            onClick={() => {
              if (user?.email) {
                authApi.logout(user.email).catch((err) => console.error("Logout error", err));
              }
              clearUser();
              navigate("/");
            }}
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
        
        <Tabs value={activeTab} onValueChange={(v: string) => navigate(`#${v}`)} className="space-y-12">
          <div className="sticky top-[121px] z-30 py-6 bg-white/90 backdrop-blur-sm -mx-6 px-6">
            <TabsList className="bg-white border border-[#406550]/10 rounded-[32px] h-16 p-1.5 w-full lg:w-fit inline-flex items-center shadow-xl shadow-[#406550]/5 gap-1">
              <TabsTrigger 
                value="dashboard" 
                className="rounded-[24px] h-full text-[#406550]/60 hover:bg-[#406550]/5 hover:text-[#406550]! data-active:bg-[#406550]! data-active:text-white! data-active:hover:bg-[#406550]! data-active:hover:text-white! px-8 font-black uppercase tracking-[0.15em] text-[10px] transition-all flex items-center gap-3"
              >
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </TabsTrigger>
              <TabsTrigger 
                value="listings" 
                className="rounded-[24px] h-full text-[#406550]/60 hover:bg-[#406550]/5 hover:text-[#406550]! data-active:bg-[#406550]! data-active:text-white! data-active:hover:bg-[#406550]! data-active:hover:text-white! px-8 font-black uppercase tracking-[0.15em] text-[10px] transition-all flex items-center gap-3"
              >
                <Package className="h-4 w-4" /> My Listings
              </TabsTrigger>
              <TabsTrigger 
                value="orders" 
                className="rounded-[24px] h-full text-[#406550]/60 hover:bg-[#406550]/5 hover:text-[#406550]! data-active:bg-[#406550]! data-active:text-white! data-active:hover:bg-[#406550]! data-active:hover:text-white! px-8 font-black uppercase tracking-[0.15em] text-[10px] transition-all flex items-center gap-3"
              >
                <Package className="h-4 w-4" /> My Orders
              </TabsTrigger>
              <TabsTrigger 
                value="profile" 
                className="rounded-[24px] h-full text-[#406550]/60 hover:bg-[#406550]/5 hover:text-[#406550]! data-active:bg-[#406550]! data-active:text-white! data-active:hover:bg-[#406550]! data-active:hover:text-white! px-8 font-black uppercase tracking-[0.15em] text-[10px] transition-all flex items-center gap-3"
              >
                <UserIcon className="h-4 w-4" /> Profile Details
              </TabsTrigger>
            </TabsList>
          </div>

          {/* DASHBOARD TAB */}
          <TabsContent value="dashboard" className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
               <div className="bg-white p-8 rounded-3xl shadow-xl shadow-[#406550]/5 border border-[#406550]/5 space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">Total Purchase Value</p>
                  <p className="text-4xl font-black text-[#406550] tracking-tighter">{formatPrice(stats.totalBuyValue)}</p>
                  <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest pt-4">
                     <ArrowDownLeft className="h-3 w-3" /> {stats.buyCount} Trade Inquiries
                  </div>
               </div>
               <div className="bg-white p-8 rounded-3xl shadow-xl shadow-[#406550]/5 border border-[#406550]/5 space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">Total Sales Realized</p>
                  <p className="text-4xl font-black text-[#406550] tracking-tighter">{formatPrice(stats.totalSellValue)}</p>
                  <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest pt-4">
                     <ArrowUpRight className="h-3 w-3" /> {stats.sellCount} Received Offers
                  </div>
               </div>
               <div className="bg-white p-8 rounded-3xl shadow-xl shadow-[#406550]/5 border border-[#406550]/5 space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">Inventory Status</p>
                  <p className="text-4xl font-black text-[#406550] tracking-tighter">{stats.activeListings}</p>
                  <div className="flex items-center gap-2 text-[10px] font-black text-[#406550]/60 uppercase tracking-widest pt-4">
                     <Clock className="h-3 w-3" /> Live Materials
                  </div>
               </div>
               <div className="bg-white p-8 rounded-3xl shadow-xl shadow-[#406550]/5 border border-[#406550]/5 space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">Successful Trades</p>
                  <p className="text-4xl font-black text-emerald-600 tracking-tighter">{stats.soldListings}</p>
                  <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest pt-4">
                     <CheckCircle2 className="h-3 w-3" /> Materials Sold
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
               <div className="lg:col-span-8 bg-white p-10 rounded-[40px] border border-[#406550]/10 shadow-2xl space-y-10">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-8">
                     <div>
                        <h3 className="text-xl font-black text-[#406550] tracking-tight uppercase tracking-[0.1em]">Trade Movement Analysis</h3>
                        <p className="text-stone-400 text-xs font-medium mt-1">Real-time visualization of material flow values.</p>
                     </div>
                     <TrendingUp className="h-6 w-6 text-emerald-600" />
                  </div>
                  
                  <div className="h-80 flex items-end gap-16 pt-12 relative">
                     <div className="absolute left-0 h-full flex flex-col justify-between text-[10px] font-black text-stone-300 py-4 uppercase tracking-widest">
                        <span>MAX</span>
                        <span>AVG</span>
                        <span>MIN</span>
                     </div>
                     
                     <div className="flex-1 h-full flex items-end justify-center gap-32 ml-12">
                        {/* Buy Bar */}
                        <div className="flex flex-col items-center gap-6 w-32 group">
                           <div className="w-full bg-stone-50 rounded-2xl relative overflow-hidden transition-all duration-1000 ease-out shadow-inner" style={{ height: stats.totalBuyValue > 0 ? "85%" : "15%" }}>
                              <div className="absolute inset-0 bg-gradient-to-t from-[#406550] to-[#5a8a6f] opacity-90 group-hover:opacity-100 transition-opacity" />
                              <div className="absolute top-4 left-0 right-0 text-center text-[10px] font-black text-white drop-shadow-md">{formatPrice(stats.totalBuyValue)}</div>
                           </div>
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">Bought History</span>
                        </div>
                        
                        {/* Sell Bar */}
                        <div className="flex flex-col items-center gap-6 w-32 group">
                           <div className="w-full bg-stone-50 rounded-2xl relative overflow-hidden transition-all duration-1000 ease-out shadow-inner" style={{ height: stats.totalSellValue > 0 ? "65%" : "15%" }}>
                              <div className="absolute inset-0 bg-gradient-to-t from-emerald-600 to-emerald-400 opacity-90 group-hover:opacity-100 transition-opacity" />
                              <div className="absolute top-4 left-0 right-0 text-center text-[10px] font-black text-white drop-shadow-md">{formatPrice(stats.totalSellValue)}</div>
                           </div>
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">Sold History</span>
                        </div>
                     </div>

                     <div className="absolute bottom-0 left-12 right-0 h-[2px] bg-stone-100 rounded-full" />
                  </div>
                  
                  <div className="pt-6 flex items-center justify-center gap-12">
                     <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-lg bg-[#406550] shadow-sm" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">Material Procurement</span>
                     </div>
                     <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-lg bg-emerald-500 shadow-sm" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">Sales Realization</span>
                     </div>
                  </div>
               </div>

               <div className="lg:col-span-4 h-full">
                  <div className="bg-[#406550] p-10 rounded-[40px] text-white shadow-2xl relative overflow-hidden h-full flex flex-col justify-between">
                     <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                     <div className="relative z-10">
                        <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-8 border border-white/20">
                           <Sparkles className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-3xl font-black leading-tight tracking-tight mb-4">Expand Your Trade Network</h3>
                        <p className="text-white/70 text-base mb-10 font-medium leading-relaxed">List your surplus or recycled materials and connect with high-intent industrial buyers across India.</p>
                     </div>
                     <Button 
                        className="w-full h-16 bg-white text-[#406550] font-black uppercase tracking-widest text-[11px] rounded-[22px] hover:bg-stone-50 shadow-2xl transition-all active:scale-95" 
                        onClick={() => navigate("/sell")}
                     >
                        Create New Listing
                     </Button>
                  </div>
               </div>
            </div>
          </TabsContent>

          {/* LISTINGS TAB */}
          <TabsContent value="listings" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <section className="bg-white p-12 shadow-2xl shadow-[#406550]/5 border border-[#406550]/10 rounded-[40px]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-stone-100 pb-10 mb-10">
                   <div>
                      <h2 className="text-3xl font-black text-[#406550] tracking-tight">Your Inventory History</h2>
                      <p className="text-base text-stone-500 font-medium mt-1">Detailed log of all active and successfully traded material lots.</p>
                   </div>
                </div>

                {loadingListings ? (
                   <div className="space-y-8">
                      {Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-3xl" />)}
                   </div>
                ) : myListings.length === 0 ? (
                   <div className="py-32 text-center">
                      <div className="h-24 w-24 rounded-full bg-stone-50 flex items-center justify-center mx-auto mb-8 shadow-inner">
                         <Package className="h-12 w-12 text-stone-200" />
                      </div>
                      <h4 className="text-stone-400 font-black uppercase tracking-[0.2em] text-sm">No Listings Found In History</h4>
                      <p className="text-stone-300 text-[11px] mt-2 font-medium uppercase tracking-widest">Start trading to build your inventory history</p>
                      <Button 
                        className="mt-10 rounded-2xl bg-[#406550] text-white font-black uppercase tracking-widest px-10 h-14 shadow-xl hover:bg-[#345241]"
                        onClick={() => navigate("/sell")}
                      >
                         List Your First Material
                      </Button>
                   </div>
                ) : (
                    <div className="space-y-8">
                       {[...myListings].sort((a, b) => Number(b.id) - Number(a.id)).map((l: Listing) => (
                         <div key={l.id} className="flex flex-col sm:flex-row gap-8 p-8 border border-stone-50 rounded-3xl hover:bg-stone-50/50 transition-all cursor-pointer group shadow-sm bg-white" onClick={() => navigate(`/listing/${l.id}`)}>
                           <div className="w-full sm:w-40 h-40 bg-stone-50 flex items-center justify-center shrink-0 border border-stone-100 rounded-2xl overflow-hidden relative shadow-inner">
                              {l.imageUrls?.[0] ? (
                                 <img src={formatImageUrl(l.imageUrls[0]) || undefined} className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-500" />
                              ) : (
                                 <Package className="h-12 w-12 text-stone-200" />
                              )}
                              {l.status === "SOLD" && (
                                <div className="absolute inset-0 bg-[#406550]/40 flex items-center justify-center backdrop-blur-[4px] border border-white/20">
                                   <div className="bg-white text-[#406550] text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-2xl">Successfully Sold</div>
                                </div>
                              )}
                           </div>
                           <div className="flex-1 min-w-0 flex flex-col justify-center space-y-4">
                              <div className="flex items-center gap-4">
                                <h4 className={cn("font-black text-2xl tracking-tighter transition-colors line-clamp-1", l.status === "SOLD" ? "text-stone-300" : "text-[#406550] group-hover:text-stone-900")}>
                                  {l.title}
                                </h4>
                                {l.status === "SOLD" && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                              </div>
                              <div className="flex flex-wrap items-center gap-6">
                                 <Badge className="bg-[#406550]/5 text-[#406550] border border-[#406550]/10 rounded-full text-[10px] font-black uppercase tracking-widest px-4 py-1.5">{formatMaterialName(l.wasteCategory)}</Badge>
                                 <div className="flex items-center gap-2 text-[11px] font-black text-stone-400 uppercase tracking-widest">
                                    <MapPin className="h-4 w-4 text-[#406550]/30" /> {l.location}
                                 </div>
                                 <div className="flex items-center gap-2 text-[11px] font-black text-stone-400 uppercase tracking-widest">
                                    <HistoryIcon className="h-4 w-4 text-[#406550]/30" /> Listed on {formatDate(l.createdAt)}
                                 </div>
                              </div>
                           </div>
                           <div className="shrink-0 flex flex-col items-end justify-center sm:pl-8 sm:border-l border-stone-100 min-w-[200px]">
                              <span className={cn("text-3xl font-black tracking-tighter", l.status === "SOLD" ? "text-stone-300" : "text-[#406550]")}>{formatPrice(l.price)}</span>
                              <div className="mt-6 flex flex-wrap gap-4">
                                 <Button 
                                   variant="ghost" 
                                   size="sm" 
                                   className="text-[#406550] font-black uppercase tracking-widest text-[10px] px-4 rounded-xl hover:bg-[#406550]/5"
                                   onClick={(e) => { e.stopPropagation(); navigate(`/listing/${l.id}`); }}
                                 >
                                   Details
                                 </Button>
                                  {l.status !== "SOLD" && l.wasteCategory?.toLowerCase() !== "services" && l.wasteCategory?.toLowerCase() !== "service" && (
                                   <>
                                     <span className="text-stone-100 flex items-center font-thin">|</span>
                                     <Button 
                                       variant="ghost" 
                                       size="sm" 
                                       className="text-emerald-600 font-black uppercase tracking-widest text-[10px] px-4 rounded-xl hover:bg-emerald-50"
                                       onClick={(e) => { e.stopPropagation(); navigate(`/sell`, { state: { listing: l } }); }}
                                     >
                                       Edit
                                     </Button>
                                     <span className="text-stone-100 flex items-center font-thin">|</span>
                                     <Button 
                                       variant="ghost" 
                                       size="sm" 
                                       className="text-rose-600 font-black uppercase tracking-widest text-[10px] px-4 rounded-xl hover:bg-rose-50"
                                       onClick={(e) => { e.stopPropagation(); /* Handle archive/delete */ }}
                                     >
                                       Archive
                                     </Button>
                                   </>
                                 )}
                              </div>
                           </div>
                        </div>
                      ))}
                   </div>
                )}
             </section>
          </TabsContent>

          {/* ORDERS TAB */}
          <TabsContent value="orders" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <section className="bg-white p-12 shadow-2xl shadow-[#406550]/5 border border-[#406550]/10 rounded-[40px]">
               <div className="mb-10">
                  <h2 className="text-3xl font-black text-[#406550] tracking-tight">Purchase History</h2>
                  <p className="text-base text-stone-500 font-medium mt-1">Movement logs of all materials procured through the trade network.</p>
                </div>
                
                  <Tabs defaultValue="sent">
                     <TabsList className="bg-transparent border border-[#406550]/10 rounded-[28px] h-14 p-1.5 mb-10 w-full sm:w-fit flex shadow-xl shadow-[#406550]/5 gap-1">
                        <TabsTrigger 
                          value="sent" 
                          className="rounded-[20px] h-full text-[#406550]/60 hover:bg-[#406550]/5 hover:text-[#406550]! data-active:bg-[#406550]! data-active:text-white! data-active:hover:bg-[#406550]! data-active:hover:text-white! px-8 font-black uppercase tracking-[0.15em] text-[10px] transition-all flex items-center justify-center"
                        >
                          Bought History
                        </TabsTrigger>
                        <TabsTrigger 
                          value="received" 
                          className="rounded-[20px] h-full text-[#406550]/60 hover:bg-[#406550]/5 hover:text-[#406550]! data-active:bg-[#406550]! data-active:text-white! data-active:hover:bg-[#406550]! data-active:hover:text-white! px-8 font-black uppercase tracking-[0.15em] text-[10px] transition-all flex items-center justify-center"
                        >
                          Received Offers
                        </TabsTrigger>
                     </TabsList>

                   <TabsContent value="sent">
                      {loadingOrders ? (
                         <Skeleton className="h-64 w-full rounded-[32px]" />
                      ) : sentOrders.length === 0 ? (
                         <div className="py-32 text-center">
                            <div className="h-20 w-20 rounded-full bg-stone-50 flex items-center justify-center mx-auto mb-6">
                               <Package className="h-10 w-10 text-stone-100" />
                            </div>
                            <p className="text-stone-400 font-black uppercase tracking-[0.2em] text-sm">No Purchase History Found</p>
                         </div>
                      ) : (
                         <div className="space-y-8">
                            {sentOrders.map((o: Order) => (
                              <div key={o.id} className="border border-stone-100 rounded-[32px] overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300">
                                 <div className="bg-stone-50 px-10 py-5 border-b border-stone-100 flex flex-wrap justify-between gap-10 text-[10px] font-black uppercase tracking-[0.15em]">
                                    <div className="flex gap-16">
                                       <div>
                                          <p className="text-stone-300 mb-2">Trade Date</p>
                                          <p className="text-[#406550]">{formatDate(o.createdAt)}</p>
                                       </div>
                                       <div>
                                          <p className="text-stone-300 mb-2">Offer Value</p>
                                          <p className="text-[#406550] font-black text-xs">{formatPrice(o.offeredPrice || 0)}</p>
                                       </div>
                                    </div>
                                    <div className="flex flex-col items-end">
                                       <p className="text-stone-300 mb-2">Transaction Hash</p>
                                       <p className="text-[#406550] font-black tracking-normal">#REK-{o.id.toString().padStart(6, '0')}</p>
                                    </div>
                                 </div>
                                 <div className="p-10 flex flex-col sm:flex-row gap-10 items-center">
                                    <div className="w-32 h-32 bg-stone-50 border border-stone-100 rounded-3xl shrink-0 flex items-center justify-center overflow-hidden shadow-inner">
                                       {o.listingImageUrl ? <img src={formatImageUrl(o.listingImageUrl) || undefined} className="h-full w-full object-cover" /> : <Package className="h-12 w-12 text-stone-200" />}
                                    </div>
                                    <div className="flex-1 flex flex-col justify-center space-y-4">
                                       <h5 className="font-black text-[#406550] text-2xl tracking-tighter hover:underline cursor-pointer">{o.listingTitle}</h5>
                                       <p className="text-sm text-stone-500 font-medium italic leading-relaxed">"Verified Supplier Response: {o.sellerNote || "In negotiation phase."}"</p>
                                       <div className="pt-2">
                                          <Badge className={`rounded-full px-5 py-1.5 text-[10px] font-black uppercase tracking-widest border-0 shadow-sm ${statusColor(o.status)}`}>{o.status}</Badge>
                                       </div>
                                    </div>
                                    <div className="flex flex-col gap-4 shrink-0 sm:justify-center min-w-[220px]">
                                       <Button 
                                          className="rounded-[18px] bg-[#406550] font-black uppercase tracking-widest text-[10px] px-8 h-14 hover:bg-[#345241] transition-all shadow-xl shadow-[#406550]/10"
                                          onClick={() => navigate(`/chat/${o.id}`, { state: { name: o.sellerName, listingTitle: o.listingTitle, type: "buy" } })}
                                       >
                                         Chat with Seller
                                       </Button>
                                       <Button variant="outline" className="rounded-[18px] border-2 border-stone-100 text-[#406550] font-black uppercase tracking-widest text-[10px] h-14 hover:bg-stone-50 transition-all">Download Invoice</Button>
                                    </div>
                                 </div>
                              </div>
                            ))}
                         </div>
                      )}
                   </TabsContent>

                   <TabsContent value="received">
                      {loadingOrders ? (
                         <Skeleton className="h-64 w-full rounded-[32px]" />
                      ) : receivedOrders.length === 0 ? (
                         <div className="py-32 text-center text-stone-300 font-black uppercase tracking-[0.2em] text-sm">No Received Inquiries Yet</div>
                      ) : (
                         <div className="space-y-8">
                            {receivedOrders.map((o: Order) => (
                              <div key={o.id} className="border border-stone-100 rounded-[32px] p-10 flex flex-col sm:flex-row gap-10 items-center bg-white shadow-sm hover:shadow-xl transition-all duration-300">
                                 <div className="w-28 h-28 bg-stone-50 border border-stone-100 rounded-[28px] shrink-0 flex items-center justify-center overflow-hidden shadow-inner">
                                    {o.listingImageUrl ? <img src={formatImageUrl(o.listingImageUrl) || undefined} className="h-full w-full object-cover" /> : <Package className="h-10 w-10 text-stone-200" />}
                                 </div>
                                 <div className="flex-1 text-center sm:text-left flex flex-col justify-center space-y-3">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-300 flex items-center gap-3 justify-center sm:justify-start">
                                       <UserIcon className="h-4 w-4 text-[#406550]/30" /> Offer from <span className="text-[#406550] font-black">{o.buyerName}</span>
                                    </p>
                                    <h5 className="font-black text-[#406550] text-2xl tracking-tighter">{o.listingTitle}</h5>
                                    <p className="text-xs text-stone-500 font-medium italic">Message Received: {o.message}</p>
                                 </div>
                                 <div className="text-center sm:text-right sm:px-10 sm:border-l sm:border-stone-100 flex flex-col justify-center space-y-3 min-w-[200px]">
                                    <p className="font-black text-[#406550] text-4xl tracking-tighter">{formatPrice(o.offeredPrice || 0)}</p>
                                    <div>
                                      <Badge className={`rounded-full px-5 py-1.5 text-[10px] font-black uppercase tracking-widest border-0 shadow-sm ${statusColor(o.status)}`}>{o.status}</Badge>
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-stone-300 pt-2">{formatDate(o.createdAt)}</p>
                                 </div>
                                 <div className="flex flex-col gap-4 shrink-0 sm:justify-center min-w-[200px]">
                                    <Button 
                                       className="rounded-[18px] bg-[#406550] font-black uppercase tracking-widest text-[10px] px-10 h-14 hover:bg-[#345241] transition-all shadow-xl shadow-[#406550]/10"
                                       onClick={() => navigate(`/chat/${o.id}`, { state: { name: o.buyerName, listingTitle: o.listingTitle, type: "sell" } })}
                                    >
                                      Chat with Buyer
                                    </Button>
                                    <Button variant="outline" className="rounded-[18px] border-2 border-stone-100 text-rose-600 font-black uppercase tracking-widest text-[10px] h-14 hover:bg-rose-50 transition-all px-10">Decline Inquiry</Button>
                                  </div>
                              </div>
                            ))}
                         </div>
                      )}
                   </TabsContent>
                </Tabs>
             </section>
          </TabsContent>

          {/* PROFILE TAB */}
          <TabsContent value="profile" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                 <div className="lg:col-span-4 lg:sticky lg:top-[195px] lg:self-start z-10">
                   <div className="bg-white p-10 rounded-[40px] border border-[#406550]/10 shadow-2xl text-center space-y-8 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-32 bg-[#406550]/5" />
                      <div className="relative z-10 space-y-6">
                        <div className="w-40 h-40 bg-[#406550] rounded-[40px] flex items-center justify-center mx-auto shadow-2xl border-[10px] border-white rotate-3">
                           <span className="text-5xl font-black text-white -rotate-3">{user.firstName[0]}{user.lastName[0]}</span>
                        </div>
                        <div>
                           <h3 className="text-3xl font-black text-[#406550] tracking-tighter">{user.firstName} {user.lastName}</h3>
                           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-stone-400 mt-2">Verified Trade Member</p>
                        </div>
                        <div className="pt-10 border-t border-stone-50 flex flex-col gap-6">
                           {eliteEnabled ? (
                           <div className="flex items-center gap-5 text-left bg-gradient-to-r from-amber-50 to-yellow-50 p-5 rounded-2xl border border-amber-200/60 shadow-inner">
                              <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center text-amber-600 shadow-sm shrink-0">
                                 <Crown className="h-6 w-6" />
                              </div>
                              <div>
                                 <p className="text-[9px] font-black uppercase tracking-widest text-amber-400 mb-0.5">Trust Score</p>
                                 <p className="text-sm font-black text-amber-700">Elite Verified</p>
                              </div>
                           </div>
                           ) : (
                            <div className="flex flex-col gap-3">
                              <div className="flex items-center gap-5 text-left bg-stone-50 p-5 rounded-2xl border border-stone-100 shadow-inner">
                                 <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm shrink-0">
                                    <ShieldCheck className="h-6 w-6" />
                                 </div>
                                 <div>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-[#4d8d40] mb-0.5">Trust Score</p>
                                    <p className="text-sm font-black text-[#406550]">Standard Member</p>
                                 </div>
                              </div>
                              {config?.eliteSubscriptionEnabled && (
                                 <Button 
                                    onClick={() => setIsUpgradeModalOpen(true)}
                                    className="w-full rounded-[18px] bg-[#406550] hover:bg-[#345241] text-white font-black uppercase tracking-widest text-[10px] h-14 shadow-xl shadow-[#406550]/10 flex items-center justify-center gap-2 cursor-pointer transition-all border-none"
                                 >
                                    <Crown className="h-4 w-4" /> Upgrade to Elite
                                 </Button>
                              )}
                            </div>
                           )}
                        </div>
                      </div>
                   </div>
                </div>
                
                <div className="lg:col-span-8 bg-white p-12 rounded-[40px] border border-[#406550]/10 shadow-2xl space-y-12">
                   <div>
                      <div className="flex items-center justify-between border-b border-stone-50 pb-6 mb-10">
                        <h3 className="text-xl font-black text-[#406550] tracking-tight uppercase tracking-[0.2em]">Identity & Contact</h3>
                        {!isEditing ? (
                          <Button
                            variant="outline"
                            onClick={() => setIsEditing(true)}
                            className="rounded-full border-2 border-stone-100 hover:border-[#406550]/30 hover:bg-[#406550]/5 transition-all h-10 px-4 gap-2 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#406550]" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#406550]">Edit</span>
                          </Button>
                        ) : (
                          <div className="flex gap-3">
                            <Button
                              variant="outline"
                              onClick={handleCancelEdit}
                              className="rounded-full border-2 border-stone-100 hover:bg-stone-50 transition-all h-10 px-6 cursor-pointer"
                            >
                              <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">Cancel</span>
                            </Button>
                            <Button
                              onClick={() => handleSaveProfile()}
                              disabled={savingProfile}
                              className="rounded-full bg-[#406550] hover:bg-[#345241] text-white transition-all h-10 px-6 gap-2 cursor-pointer border-none"
                            >
                              <span className="text-[10px] font-black uppercase tracking-widest">{savingProfile ? "Saving..." : "Save"}</span>
                            </Button>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                         <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] ml-2">Legal First Name</label>
                            {isEditing ? (
                              <input
                                type="text"
                                value={editFirstName}
                                onChange={(e) => setEditFirstName(e.target.value)}
                                className="h-16 w-full rounded-[22px] bg-white border-2 border-[#406550]/20 focus:border-[#406550] px-8 font-black text-stone-900 shadow-sm outline-none transition-all"
                              />
                            ) : (
                              <div className="h-16 rounded-[22px] bg-stone-50 border border-stone-100 flex items-center px-8 font-black text-stone-900 shadow-inner">{user.firstName}</div>
                            )}
                         </div>
                         <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] ml-2">Legal Last Name</label>
                            {isEditing ? (
                              <input
                                type="text"
                                value={editLastName}
                                onChange={(e) => setEditLastName(e.target.value)}
                                className="h-16 w-full rounded-[22px] bg-white border-2 border-[#406550]/20 focus:border-[#406550] px-8 font-black text-stone-900 shadow-sm outline-none transition-all"
                              />
                            ) : (
                              <div className="h-16 rounded-[22px] bg-stone-50 border border-stone-100 flex items-center px-8 font-black text-stone-900 shadow-inner">{user.lastName}</div>
                            )}
                         </div>
                         <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] ml-2">Primary Email Address</label>
                             {isEditing ? (
                               <div className="flex items-center h-16 rounded-[22px] bg-white border-2 border-[#406550]/20 focus-within:border-[#406550] px-8 gap-4 shadow-sm transition-all">
                                 <Mail className="h-5 w-5 text-[#406550]/30" />
                                 <input
                                   type="email"
                                   value={editEmail}
                                   onChange={(e) => setEditEmail(e.target.value)}
                                   className="flex-1 font-black text-stone-900 outline-none bg-transparent"
                                 />
                               </div>
                             ) : (
                               <div className="h-16 rounded-[22px] bg-stone-50 border border-stone-100 flex items-center px-8 font-black text-stone-900 gap-4 shadow-inner">
                                 <Mail className="h-5 w-5 text-[#406550]/30" /> {user.email}
                               </div>
                             )}
                         </div>
                         <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] ml-2">Verified Mobile Number</label>
                            {isEditing ? (
                              <div className="flex items-center h-16 rounded-[22px] bg-white border-2 border-[#406550]/20 focus-within:border-[#406550] px-8 gap-4 shadow-sm transition-all">
                                <Phone className="h-5 w-5 text-[#406550]/30" />
                                <input
                                  type="tel"
                                  value={editPhone}
                                  onChange={(e) => setEditPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                  className="flex-1 font-black text-stone-900 outline-none bg-transparent"
                                  maxLength={10}
                                />
                              </div>
                            ) : (
                              <div className="h-16 rounded-[22px] bg-stone-50 border border-stone-100 flex items-center px-8 font-black text-stone-900 gap-4 shadow-inner">
                                <Phone className="h-5 w-5 text-[#406550]/30" /> {user.phone}
                              </div>
                            )}
                         </div>
                      </div>
                   </div>

                   <div>
                    <div>
                      <h3 className="text-xl font-black text-[#406550] tracking-tight uppercase tracking-[0.2em] border-b border-stone-50 pb-6 mb-10">Default Shipping Address</h3>
                      {shippingAddress ? (
                            <div className="bg-stone-50 rounded-[32px] p-8 border border-stone-100 shadow-inner space-y-4">
                               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                     <p className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] mb-1">Receiver Name</p>
                                     <p className="font-bold text-slate-900">{shippingAddress.fullName}</p>
                                  </div>
                                  <div>
                                     <p className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] mb-1">Contact Details</p>
                                     <p className="font-bold text-slate-900">{shippingAddress.email} | {shippingAddress.phone}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                     <p className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] mb-1">Street Address</p>
                                     <p className="font-bold text-slate-900">{shippingAddress.address}</p>
                                  </div>
                                  <div>
                                     <p className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] mb-1">City / State</p>
                                     <p className="font-bold text-slate-900">{shippingAddress.city}, {shippingAddress.state}</p>
                                  </div>
                                  <div>
                                     <p className="text-[10px] font-black uppercase tracking-widest text-[#4d8d40] mb-1">ZIP Code</p>
                                     <p className="font-bold text-slate-900">{shippingAddress.zipCode}</p>
                                  </div>
                               </div>
                            </div>
                      ) : (
                         <div className="bg-stone-50 rounded-[32px] p-8 border border-stone-100 shadow-inner text-center">
                            <p className="text-stone-400 font-bold uppercase tracking-widest text-xs">No Default Shipping Details Set</p>
                            <p className="text-[#4d8d40] font-bold uppercase tracking-widest text-[9px] mt-1">Check the "Set as default inputs" option during checkout to save address details.</p>
                         </div>
                      )}
                    </div>

                    <div>
                       <h3 className="text-xl font-black text-[#406550] tracking-tight uppercase tracking-[0.2em] border-b border-stone-50 pb-6 mb-10">Security Preferences</h3>
                       <div className="flex flex-wrap gap-6">
                          <Button variant="outline" className="h-14 rounded-2xl border-2 border-stone-100 font-black uppercase tracking-widest text-[10px] px-10 hover:bg-stone-50 hover:border-stone-200 shadow-sm transition-all">Update Security Credentials</Button>
                          <Button variant="outline" className="h-14 rounded-2xl border-2 border-stone-100 font-black uppercase tracking-widest text-[10px] px-10 hover:bg-stone-50 hover:border-stone-200 shadow-sm transition-all">Two-Factor Authentication</Button>
                       </div>
                    </div></div>
                </div>
             </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* ── Elite Upgrade Benefits Showcase Modal ───────────────────────── */}
      {isUpgradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-[40px] border border-[#406550]/10 bg-white p-8 sm:p-12 shadow-2xl animate-in zoom-in-95 duration-300">
            {/* Background design */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#F0FDF4] rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#F0FDF4]/50 rounded-full blur-3xl pointer-events-none" />

            <button 
              onClick={() => setIsUpgradeModalOpen(false)}
              className="absolute right-6 top-6 rounded-full border border-stone-100 p-2 text-stone-400 hover:bg-stone-50 hover:text-stone-700 transition-all cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center space-y-3 mb-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0FDF4] text-[#406550] shadow-md border border-[#DCFCE7]">
                <Crown className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-black text-[#406550] tracking-tighter">
                Upgrade to <span className="text-[#406550] bg-emerald-50 px-2.5 py-0.5 rounded-2xl">Rekore Elite</span>
              </h2>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                Power your industrial raw materials trading with maximum trust, elite exposure, and premium benefits.
              </p>
            </div>

            {/* Benefits list */}
            <div className="grid gap-4 sm:grid-cols-2 mb-10">
              <div className="p-5 rounded-3xl bg-[#F0FDF4]/60 border border-[#DCFCE7] flex gap-4 text-left">
                <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center text-[#406550] shadow-sm shrink-0 border border-[#DCFCE7]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-800">Gold Trust Badge</h4>
                  <p className="text-[11px] text-stone-500 leading-relaxed mt-0.5">Automated Elite Crown badge displayed next to all your listings and profile.</p>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-[#F0FDF4]/60 border border-[#DCFCE7] flex gap-4 text-left">
                <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center text-[#406550] shadow-sm shrink-0 border border-[#DCFCE7]">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-800">3x Search Boost</h4>
                  <p className="text-[11px] text-stone-500 leading-relaxed mt-0.5">Your materials are pinned at the top of buyer searches for maximum visibility.</p>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-[#F0FDF4]/60 border border-[#DCFCE7] flex gap-4 text-left">
                <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center text-[#406550] shadow-sm shrink-0 border border-[#DCFCE7]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-800">Zero Trade Fees</h4>
                  <p className="text-[11px] text-stone-500 leading-relaxed mt-0.5">Pay absolutely ₹0 commission or listing charges on any material transaction.</p>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-[#F0FDF4]/60 border border-[#DCFCE7] flex gap-4 text-left">
                <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center text-[#406550] shadow-sm shrink-0 border border-[#DCFCE7]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-800">Premium Direct Leads</h4>
                  <p className="text-[11px] text-stone-500 leading-relaxed mt-0.5">Receive immediate SMS and email alerts for matches in raw material demand.</p>
                </div>
              </div>
            </div>

            {/* Pricing Plans Toggle */}
            <div className="grid gap-6 sm:grid-cols-2 mt-4 pt-4">
              <div className="p-6 rounded-[32px] border-2 border-stone-100 hover:border-[#DCFCE7] transition-all text-center relative bg-white shadow-sm flex flex-col justify-between h-full min-h-[220px]">
                <div className="space-y-4">
                  <div>
                    <span className="text-[9.5px] font-black uppercase tracking-wider bg-stone-100 text-stone-500 px-3 py-1 rounded-full">Monthly Plan</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-3xl font-black text-stone-900">₹999<span className="text-sm text-stone-400 font-bold">/mo</span></p>
                    <p className="text-[10px] text-stone-400 font-bold">+18% GST (₹1,178.82 Total)</p>
                  </div>
                </div>
                <Button 
                  onClick={() => {
                    setIsUpgradeModalOpen(false);
                    navigate("/account/upgrade-elite?plan=monthly");
                  }}
                  className="w-full rounded-2xl bg-white border-2 border-stone-200 text-[#406550] hover:bg-stone-50 font-bold text-xs h-11 cursor-pointer mt-4"
                >
                  Choose Monthly
                </Button>
              </div>

              <div className="p-6 rounded-[32px] border-2 border-[#DCFCE7] hover:border-emerald-300 transition-all text-center relative bg-[#F0FDF4]/30 shadow-sm flex flex-col justify-between h-full min-h-[220px]">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="whitespace-nowrap text-[9px] font-black uppercase tracking-wider bg-[#406550] text-white px-3.5 py-1 rounded-full shadow-md">Best Value · Save 33%</span>
                </div>
                <div className="space-y-4">
                  <div className="pt-1">
                    <span className="text-[9.5px] font-black uppercase tracking-wider bg-[#DCFCE7] text-[#406550] px-3 py-1 rounded-full opacity-0">Yearly Plan</span>
                  </div>
                  <div className="space-y-1 pt-1">
                    <p className="text-3xl font-black text-stone-900">₹7,999<span className="text-sm text-stone-400 font-bold">/yr</span></p>
                    <p className="text-[10px] text-stone-400 font-bold">+18% GST (₹9,438.82 Total)</p>
                  </div>
                </div>
                <Button 
                  onClick={() => {
                    setIsUpgradeModalOpen(false);
                    navigate("/account/upgrade-elite?plan=yearly");
                  }}
                  className="w-full rounded-2xl bg-[#406550] hover:bg-[#345241] text-white font-bold text-xs h-11 shadow-md border-none cursor-pointer mt-4"
                >
                  Choose Yearly
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
