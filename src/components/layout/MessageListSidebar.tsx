import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  MessageCircle, 
  ShoppingBag,
  Tag
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ordersApi } from "@/api/orders.api";
import { useAuthStore } from "@/store/auth.store";
import type { Order } from "@/types";
import { getTimeAgo } from "@/lib/helpers";
import { cn } from "@/lib/utils";

interface MessageListSidebarProps {
  activeOrderId?: string;
}

export default function MessageListSidebar({ activeOrderId }: MessageListSidebarProps) {
  const user = useAuthStore((s) => s.user);
  const [inquiries, setInquiries] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"buying" | "selling">("buying");
  const [buyingCount, setBuyingCount] = useState(0);
  const [sellingCount, setSellingCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchInquiries = async () => {
      setLoading(true);
      try {
        const [sentRes, receivedRes] = await Promise.all([
          ordersApi.getSent({ page: 0, size: 50 }),
          ordersApi.getReceived({ page: 0, size: 50 }),
        ]);
        
        const sentList = sentRes.data?.content || [];
        const receivedList = receivedRes.data?.content || [];

        // Count pending (unread) inquiries only for Selling (inward/received) list
        const sentPendingCount = 0;
        const receivedPendingCount = receivedList.filter(o => o.status === "PENDING").length;

        setBuyingCount(sentPendingCount);
        setSellingCount(receivedPendingCount);

        const all = activeTab === "buying" ? sentList : receivedList;
        setInquiries(all);
      } catch (error) {
        console.error("Fetch inquiries error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
    const interval = setInterval(fetchInquiries, 10000); // Auto refresh list every 10s
    return () => clearInterval(interval);
  }, [user, activeTab]);

  return (
    <div className="w-full md:w-[380px] shrink-0 bg-white border-r border-[#4D8D40]/30 flex flex-col h-full">
      <div className="p-6 border-b border-[#4D8D40]/30 shrink-0">
        <h1 className="text-2xl font-black text-[#1A3124] tracking-tight">Messages</h1>
        <p className="text-xs text-[#4D8D40] font-medium mt-1">Manage your inquiries and negotiations</p>
        
        <div className="flex bg-[#F4F7EE] p-1 rounded-full w-full border border-[#4D8D40]/30 mt-4">
          <button
            onClick={() => setActiveTab("buying")}
            className={cn(
              "flex-1 py-2 text-[9px] font-black uppercase tracking-[0.15em] transition-all rounded-full flex items-center justify-center gap-2",
              activeTab === "buying" 
                ? "bg-[#1A3124] text-white shadow-sm" 
                : "text-[#4D8D40] hover:text-[#1A3124]"
            )}
          >
            <span>Buying</span>
            {buyingCount > 0 && (
              <span className={cn(
                "flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[8px] font-black",
                activeTab === "buying" ? "bg-[#F4F7EE] text-[#1A3124]" : "bg-[#1A3124] text-white"
              )}>
                {buyingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("selling")}
            className={cn(
              "flex-1 py-2 text-[9px] font-black uppercase tracking-[0.15em] transition-all rounded-full flex items-center justify-center gap-2",
              activeTab === "selling" 
                ? "bg-[#1A3124] text-white shadow-sm" 
                : "text-[#4D8D40] hover:text-[#1A3124]"
            )}
          >
            <span>Selling</span>
            {sellingCount > 0 && (
              <span className={cn(
                "flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[8px] font-black",
                activeTab === "selling" ? "bg-[#F4F7EE] text-[#1A3124]" : "bg-[#1A3124] text-white"
              )}>
                {sellingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-white">
        {loading && inquiries.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        ) : inquiries.length > 0 ? (
          inquiries.map((order) => {
            const isActive = String(order.id) === String(activeOrderId);
            const isUnread = activeTab === "selling" && order.status === "PENDING";
            
            return (
              <Link
                key={order.id}
                to={`/chat/${order.id}`}
                state={{
                  name: activeTab === "buying" ? order.sellerName : order.buyerName,
                  listingTitle: order.listingTitle,
                  type: activeTab === "buying" ? "buy" : "sell"
                }}
                className={cn(
                  "group block rounded-2xl p-4 border transition-all active:scale-[0.99]",
                  isActive
                    ? "bg-[#1A3124] border-[#4D8D40] text-white shadow-lg shadow-[#1A3124]/20"
                    : "bg-white border-[#4D8D40]/30 hover:border-[#4D8D40] hover:shadow-sm"
                )}
              >
                <div className="flex gap-4 items-center">
                  <div className={cn(
                    "h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border relative",
                    isActive 
                      ? "bg-white/10 border-white/20" 
                      : "bg-[#F4F7EE] border-[#4D8D40]/30"
                  )}>
                    {activeTab === "buying" ? (
                      <ShoppingBag className={cn("h-5 w-5", isActive ? "text-white" : "text-[#4D8D40]")} />
                    ) : (
                      <Tag className={cn("h-5 w-5", isActive ? "text-white" : "text-[#4D8D40]")} />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-0.5">
                      <h3 className={cn(
                        "font-bold truncate pr-2 text-xs flex items-center gap-1.5",
                        isActive ? "text-white" : "text-[#1A3124]"
                      )}>
                        {activeTab === "buying" ? order.sellerName : order.buyerName}
                        {isUnread && (
                          <span className="relative flex h-2 w-2 shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                          </span>
                        )}
                      </h3>
                      <span className={cn(
                        "text-[8px] font-bold uppercase whitespace-nowrap",
                        isActive ? "text-white/60" : "text-[#4D8D40]"
                      )}>
                        {getTimeAgo(order.updatedAt)}
                      </span>
                    </div>
                    
                    <p className={cn(
                      "text-xs truncate font-semibold mb-1.5",
                      isActive ? "text-white/80" : "text-[#1A3124]"
                    )}>
                      {order.listingTitle}
                    </p>
                    
                    <div className="flex items-center gap-2">
                      <Badge className={cn(
                        "text-[8px] h-4.5 px-1.5 font-bold uppercase tracking-tighter shadow-none border-[#4D8D40]/30",
                        isActive 
                          ? "bg-white/20 text-white border-transparent" 
                          : "bg-[#F4F7EE] text-[#1A3124]"
                      )}>
                        {order.status}
                      </Badge>
                      <p className={cn(
                        "text-[10px] truncate font-medium flex-1",
                        isActive ? "text-white/60" : "text-[#4D8D40]"
                      )}>
                        {order.message || "No message preview"}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="text-center py-12 bg-[#F4F7EE] rounded-3xl border border-[#4D8D40]/30 shadow-sm p-4">
            <MessageCircle className="h-8 w-8 text-slate-200 mx-auto mb-3" />
            <h3 className="font-bold text-[#1A3124] text-sm">No messages yet</h3>
            <p className="text-xs text-[#4D8D40] mt-1 max-w-[200px] mx-auto leading-normal">
              {activeTab === "buying" 
                ? "Inquiries you send will appear here." 
                : "Questions from buyers will appear here."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
