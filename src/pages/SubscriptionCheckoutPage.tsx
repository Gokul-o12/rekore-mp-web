import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";
import { subscriptionApi } from "@/api/subscription.api";
import { Button } from "@/components/ui/button";
import { 
  CreditCard, 
  Crown, 
  ArrowLeft, 
  CheckCircle2, 
  Receipt,
  Sparkles,
  Lock
} from "lucide-react";
import { toast } from "sonner";

export default function SubscriptionCheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const planParam = searchParams.get("plan")?.toUpperCase();
  const planType: "MONTHLY" | "YEARLY" = planParam === "YEARLY" ? "YEARLY" : "MONTHLY";

  const basePrice = planType === "MONTHLY" ? 999 : 7999;
  const gst = Number((basePrice * 0.18).toFixed(2));
  const grandTotal = basePrice + gst;

  // Checkout inputs
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [nameOnCard, setNameOnCard] = useState("");

  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [receipt, setReceipt] = useState<any>(null);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !expiry || !cvv || !nameOnCard) {
      toast.error("Please fill in all credit card details");
      return;
    }

    setLoading(true);
    try {
      // Simulate processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const paymentId = "pay_sandbox_" + Math.random().toString(36).substr(2, 9);
      
      const res = await subscriptionApi.confirm({
        paymentId,
        planType,
        amount: grandTotal,
      });

      if (res.success && res.data) {
        setReceipt(res.data);
        setPaymentSuccess(true);
        
        // Dynamic real-time update to auth store
        if (user) {
          setUser({ ...user, eliteVerified: true });
        }
        toast.success("Welcome to Rekore Elite!");
      } else {
        toast.error("Payment validation failed");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to process transaction");
    } finally {
      setLoading(false);
    }
  };

  if (paymentSuccess && receipt) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-6 sm:p-12 animate-in fade-in duration-300">
        <div className="w-full max-w-lg bg-white rounded-[40px] border border-[#4D8D40]/20 p-10 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#F4F7EE]/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#F4F7EE]/40 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-[#F4F7EE] text-[#4D8D40] shadow-md">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-black text-[#1A3124] tracking-tighter">Upgrade Successful!</h2>
              <p className="text-xs font-bold text-[#4D8D40] uppercase tracking-widest flex items-center justify-center gap-1.5">
                <Crown className="h-4 w-4 text-[#4D8D40]" /> Welcome to Rekore Elite
              </p>
            </div>

            {/* Receipt Summary */}
            <div className="p-6 rounded-3xl bg-[#F9FBF7] border border-[#4D8D40]/20 text-left space-y-4">
              <div className="flex items-center gap-2 border-b border-[#4D8D40]/20 pb-3 text-[#1A3124]">
                <Receipt className="h-4 w-4 text-[#4D8D40]" />
                <span className="text-xs font-bold uppercase tracking-wider">Billing Invoice</span>
              </div>

              <div className="text-xs space-y-2 text-[#4D8D40]">
                <div className="flex justify-between">
                  <span>Subscriber</span>
                  <span className="font-bold text-[#1A3124]">{receipt.userFullName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Subscription Plan</span>
                  <span className="font-bold text-[#1A3124] uppercase">{receipt.planType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Status</span>
                  <span className="font-bold text-[#4D8D40] bg-[#F4F7EE] px-2 py-0.5 rounded-full text-[10px]">SUCCESS</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Period</span>
                  <span className="font-bold text-[#1A3124]">
                    {new Date(receipt.startDate).toLocaleDateString()} - {new Date(receipt.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Gateway ID</span>
                  <span className="font-mono text-[#1A3124]">{receipt.paymentId}</span>
                </div>
                <div className="flex justify-between border-t border-[#4D8D40]/20 pt-3 text-sm font-black text-[#1A3124]">
                  <span>Total Amount Paid</span>
                  <span>₹{receipt.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            <Button
              onClick={() => navigate("/account")}
              className="w-full rounded-2xl bg-[#1A3124] text-white font-bold text-xs h-12 hover:bg-[#4D8D40] shadow-lg border-none cursor-pointer"
            >
              Go to My Account
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background py-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header navigation */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate("/account")}
            className="rounded-full border border-[#4D8D40]/25 p-2 text-[#1A3124] hover:bg-[#F4F7EE] bg-white transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[#4D8D40]">Upgrade Process</p>
            <h1 className="text-2xl font-black text-[#1A3124] tracking-tighter">Complete Checkout</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Billing Form */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-[32px] border border-[#4D8D40]/20 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-[#4D8D40]/20 pb-4">
              <div className="h-8 w-8 bg-[#F4F7EE] rounded-lg flex items-center justify-center text-[#4D8D40] shadow-sm shrink-0">
                <CreditCard className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-[#1A3124]">Secure Payment Details</h3>
            </div>

            <form onSubmit={handlePayment} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#4D8D40]">Cardholder Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter full name"
                  value={nameOnCard}
                  onChange={(e) => setNameOnCard(e.target.value)}
                  className="w-full rounded-2xl border border-[#4D8D40]/30 bg-stone-50 py-3 px-4 text-xs outline-none focus:border-[#1A3124] focus:ring-2 focus:ring-[#F4F7EE]/30 text-[#1A3124] placeholder-stone-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#4D8D40]">Card Number</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={16}
                    placeholder="4111 2222 3333 4444"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-2xl border border-[#4D8D40]/30 bg-stone-50 py-3 pl-4 pr-12 text-xs outline-none focus:border-[#1A3124] focus:ring-2 focus:ring-[#F4F7EE]/30 text-[#1A3124] placeholder-stone-400"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
                    <span className="text-[9px] font-bold text-[#4D8D40]">VISA</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#4D8D40]">Expiry Date</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="w-full rounded-2xl border border-[#4D8D40]/30 bg-stone-50 py-3 px-4 text-xs outline-none focus:border-[#1A3124] focus:ring-2 focus:ring-[#F4F7EE]/30 text-center text-[#1A3124] placeholder-stone-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#4D8D40]">CVV / CVC</label>
                  <input
                    type="password"
                    required
                    maxLength={3}
                    placeholder="***"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-2xl border border-[#4D8D40]/30 bg-stone-50 py-3 px-4 text-xs outline-none focus:border-[#1A3124] focus:ring-2 focus:ring-[#F4F7EE]/30 text-center text-[#1A3124] placeholder-stone-400"
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full rounded-2xl bg-[#1A3124] text-white font-bold text-xs h-12 hover:bg-[#4D8D40] shadow-lg border-none cursor-pointer"
                >
                  {loading ? "Processing Payment..." : `Secure Pay ₹${grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
                </Button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#4D8D40] mt-2">
                <Lock className="h-3 w-3" />
                <span>SSL Encrypted sandbox gateway connection</span>
              </div>
            </form>
          </div>

          {/* Invoice Summary */}
          <div className="lg:col-span-5 bg-white p-8 sm:p-10 rounded-[32px] border border-[#4D8D40]/20 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-[#4D8D40]/20 pb-4">
              <div className="h-8 w-8 bg-[#F4F7EE] rounded-lg flex items-center justify-center text-[#4D8D40] shadow-sm shrink-0">
                <Crown className="h-4 w-4 text-[#4D8D40]" />
              </div>
              <h3 className="text-sm font-bold text-[#1A3124]">Order Summary</h3>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[9px] font-black uppercase tracking-wider bg-[#F4F7EE] text-[#4D8D40] px-3 py-1 rounded-full">
                  {planType} PLAN
                </span>
                <h4 className="text-base font-black text-[#1A3124] mt-2">Rekore Elite Premium Upgrade</h4>
                <p className="text-xs text-[#4D8D40] mt-1">Full premium dashboard access, active crown verified trade trust status.</p>
              </div>

              <div className="border-t border-[#4D8D40]/20 pt-4 space-y-2.5 text-xs text-[#4D8D40]">
                <div className="flex justify-between">
                  <span>Subtotal Price</span>
                  <span className="font-bold text-[#1A3124]">₹{basePrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST / Tax (18%)</span>
                  <span className="font-bold text-[#1A3124]">₹{gst.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between border-t border-[#4D8D40]/20 pt-4 text-base font-black text-[#1A3124]">
                  <span>Grand Total</span>
                  <span className="text-[#4D8D40]">₹{grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F9FBF7] border border-[#4D8D40]/20 flex gap-3 text-left">
                <div className="h-8 w-8 bg-white rounded-xl flex items-center justify-center text-[#4D8D40] shadow-sm shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-[#1A3124]">Elite Guarantee</h5>
                  <p className="text-[10px] text-[#4D8D40] leading-relaxed mt-0.5">Dynamically upgrades in real-time across your Web Marketplace profile, Mobile App interfaces, and active product listings.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
