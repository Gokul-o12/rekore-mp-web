import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { 
  Send, 
  User, 
  MoreVertical,
  ChevronLeft,
  CheckCheck,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { messagesApi, type Message } from "@/api/messages.api";
import { ordersApi } from "@/api/orders.api";
import { useAuthStore } from "@/store/auth.store";
import MessageListSidebar from "@/components/layout/MessageListSidebar";

const POLL_INTERVAL = 5000;

export default function ChatPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  
  const state = location.state || {};
  const name = state.name || "User";
  const listingTitle = state.listingTitle || "Material Details";
  const type = state.type || "buy";

  const [order, setOrder] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchMessages = useCallback(async (silent = false) => {
    if (!orderId) return;
    if (!silent) setLoading(true);
    try {
      const res = await messagesApi.getMessages(orderId);
      if (res.data) {
        setMessages(res.data);
      }
    } catch (error) {
      console.error("Fetch messages error:", error);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      try {
        const res = await ordersApi.getById(orderId);
        if (res.success && res.data) {
          setOrder(res.data);
          
          // Auto clear notification: If current user is the seller and status is PENDING, change to IN_NEGOTIATION
          const isSeller = String(user?.userId) === String(res.data.sellerId);
          if (isSeller && res.data.status === "PENDING") {
            try {
              await ordersApi.updateStatus(orderId, "IN_NEGOTIATION");
              const freshRes = await ordersApi.getById(orderId);
              if (freshRes.success && freshRes.data) {
                setOrder(freshRes.data);
              }
            } catch (err) {
              console.error("Auto clear notification status error:", err);
            }
          }
        }
      } catch (err) {
        console.error("Fetch order details error:", err);
      }
    };
    fetchOrder();
    fetchMessages();
    const interval = setInterval(() => fetchMessages(true), POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [orderId, fetchMessages, user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !orderId || sending) return;

    setSending(true);
    const content = inputText.trim();
    setInputText("");
    
    try {
      const res = await messagesApi.sendMessage(orderId, content);
      if (res.data) {
        setMessages((prev) => [...prev, res.data!]);
      }
    } catch (error) {
      setInputText(content);
      console.error("Send message error:", error);
    } finally {
      setSending(false);
    }
  };

  const isBuyer = order ? String(user?.userId) === String(order.buyerId) : type === "buy";
  const displayName = order 
    ? (isBuyer ? order.sellerName : order.buyerName) 
    : name;
  const currentListingTitle = order ? order.listingTitle : listingTitle;
  const currentChatType = isBuyer ? "buy" : "sell";

  return (
    <div className="flex h-[calc(100vh-64px)] bg-background overflow-hidden">
      {/* Left Sidebar (Hidden on mobile inside chat detail view) */}
      <div className="hidden md:block h-full shrink-0 border-r border-[#4D8D40]/10">
        <MessageListSidebar activeOrderId={orderId} />
      </div>

      {/* Right Column: Chat Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Chat Header */}
        <div className="bg-white border-b border-[#4D8D40]/10 px-4 py-3 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full md:hidden">
              <ChevronLeft className="h-6 w-6" />
            </Button>
            
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#F4F7EE] border border-[#4D8D40]/20 flex items-center justify-center">
                <User className="h-5 w-5 text-[#4D8D40]" />
              </div>
              <div>
                <h2 className="font-bold text-[#1A3124] leading-tight flex items-center gap-2">
                  {displayName}
                  <Badge variant="secondary" className={`text-[9px] h-4 px-1.5 font-bold uppercase ${
                    currentChatType === "buy" ? "bg-blue-50 text-blue-600" : "bg-[#F4F7EE] text-[#4D8D40]"
                  }`}>
                    {currentChatType === "buy" ? "Seller" : "Buyer"}
                  </Badge>
                </h2>
                <p className="text-[10px] font-medium text-[#4D8D40] truncate max-w-[200px] sm:max-w-md">
                  Discussing: <span className="text-[#1A3124] font-bold">{currentListingTitle}</span>
                </p>
              </div>
            </div>
          </div>
          
          <Button variant="ghost" size="icon" className="rounded-full">
            <MoreVertical className="h-5 w-5 text-[#4D8D40]" />
          </Button>
        </div>

        {/* Messages Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-[#F9FBF7]"
        >
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-1/3 rounded-2xl rounded-bl-none" />
              <Skeleton className="h-10 w-1/2 rounded-2xl rounded-br-none ml-auto" />
              <Skeleton className="h-16 w-1/4 rounded-2xl rounded-bl-none" />
            </div>
          ) : messages.length > 0 ? (
            messages.map((msg, index) => {
              const isMe = String(msg.senderId) === String(user?.userId);
              const isLatest = index === messages.length - 1;
              const secondsAgo = (new Date().getTime() - new Date(msg.createdAt).getTime()) / 1000;
              
              let tickElement = null;
              if (isMe) {
                if (isLatest) {
                  if (secondsAgo < 5) {
                    tickElement = <Check className="h-3 w-3 text-[#1A3124]" />;
                  } else {
                    tickElement = <CheckCheck className="h-3 w-3 text-[#1A3124]" />;
                  }
                } else {
                  tickElement = <CheckCheck className="h-3 w-3 text-emerald-400" />;
                }
              }

              return (
                <div 
                  key={msg.id} 
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] sm:max-w-[70%] space-y-1`}>
                    <div 
                      className={`px-4 py-2.5 rounded-2xl shadow-sm text-sm font-medium leading-relaxed ${
                        isMe 
                          ? "bg-[#1A3124] text-white rounded-br-none" 
                          : "bg-[#F4F7EE] text-[#1A3124] border border-[#4D8D40]/25 rounded-bl-none"
                      }`}
                    >
                      {msg.content}
                    </div>
                    <div className={`flex items-center gap-1.5 text-[10px] font-bold text-[#4D8D40] ${isMe ? "justify-end" : "justify-start"}`}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {tickElement}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
              <MessageSquareIcon className="h-16 w-16 mb-4 text-[#1A3124]" />
              <p className="text-sm font-bold text-[#1A3124]">Start the conversation</p>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="bg-white border-t border-[#4D8D40]/10 p-4 shrink-0 shadow-2xl">
          <form 
            onSubmit={handleSendMessage}
            className="mx-auto max-w-4xl flex gap-3 items-center"
          >
            <div className="flex-1 relative">
              <Input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message..."
                className="pr-12 h-12 rounded-2xl border border-[#4D8D40]/30 bg-stone-50 text-[#1A3124] placeholder:text-[#4D8D40] focus:ring-emerald-500 focus:border-[#4D8D40]/50 text-sm font-medium"
                disabled={sending}
              />
            </div>
            <Button 
              type="submit" 
              disabled={!inputText.trim() || sending}
              className="h-12 w-12 rounded-2xl bg-[#1A3124] hover:bg-emerald-700 transition-all shrink-0"
            >
              {sending ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

function MessageSquareIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
