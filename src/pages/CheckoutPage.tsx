import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle2, ChevronRight, MapPin, CreditCard, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { formatPrice } from "@/lib/helpers";
import { authApi } from "@/api/auth.api";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  
  // Extract listing/cart data from state if available
  const productInfo = location.state?.listing;
  const isDirectBuy = !!productInfo;
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [addressType, setAddressType] = useState<"OWN" | "OTHER">("OWN");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "COD">("COD");
  const [setAsDefault, setSetAsDefault] = useState(false);
  
  // Auto-filled user address details
  const savedDefaults = JSON.parse(localStorage.getItem("default_shipping_inputs") || "{}");
  const [formData, setFormData] = useState({
    fullName: savedDefaults.fullName || user?.fullName || "",
    email: savedDefaults.email || user?.email || "",
    phone: savedDefaults.phone || user?.phone || "",
    address: savedDefaults.address || (user as any)?.address || "",
    city: savedDefaults.city || (user as any)?.city || "",
    state: savedDefaults.state || (user as any)?.state || "",
    zipCode: savedDefaults.zipCode || (user as any)?.zipCode || "",
  });

  const [otherAddress, setOtherAddress] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
  });

  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    validThru: "",
    cvv: ""
  });

  useEffect(() => {
    const saved = localStorage.getItem("default_shipping_inputs");
    if (!saved && user?.email) {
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
            setFormData(prev => ({
              ...prev,
              ...fetchedAddress
            }));
          }
        })
        .catch(err => console.error("Error fetching default address:", err));
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (addressType === "OWN") {
      setFormData(prev => ({ ...prev, [name]: value }));
    } else {
      setOtherAddress(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCardDetails(prev => ({ ...prev, [name]: value }));
  };

  const handleAddressTypeChange = (type: "OWN" | "OTHER") => {
    setAddressType(type);
    if (type === "OWN") {
      const saved = JSON.parse(localStorage.getItem("default_shipping_inputs") || "{}");
      setFormData({
        fullName: saved.fullName || user?.fullName || "",
        email: saved.email || user?.email || "",
        phone: saved.phone || user?.phone || "",
        address: saved.address || (user as any)?.address || "",
        city: saved.city || (user as any)?.city || "",
        state: saved.state || (user as any)?.state || "",
        zipCode: saved.zipCode || (user as any)?.zipCode || "",
      });
    }
  };

  const currentAddress = addressType === "OWN" ? formData : otherAddress;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod === "CARD") {
      if (!cardDetails.cardNumber || !cardDetails.validThru || !cardDetails.cvv) {
        toast.error("Please fill in all credit card details.");
        return;
      }
    }

    if (setAsDefault) {
      localStorage.setItem("default_shipping_inputs", JSON.stringify(currentAddress));
      if (user?.email) {
        authApi.saveAddress({
          ...currentAddress,
          email: user.email
        }).catch(err => console.error("Failed to save address to DB:", err));
      }
    }

    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setSuccess(true);
      toast.success("Order placed successfully!", {
        description: "You will receive an email confirmation shortly."
      });
    }, 1500);
  };

  const subtotal = isDirectBuy ? productInfo.price : 0;
  const total = subtotal;

  if (success) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl min-h-[80vh] flex items-center justify-center">
        <div className="w-full bg-[#F9FBF7] rounded-[32px] p-8 md:p-12 shadow-2xl border border-[#4D8D40]/20">
          <div className="text-center mb-10">
            <div className="mx-auto w-24 h-24 bg-[#F4F7EE] rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="h-12 w-12 text-[#4D8D40]" />
            </div>
            <h2 className="text-4xl font-extrabold text-[#1A3124] mb-4 tracking-tight">Order Confirmed!</h2>
            <p className="text-[#1A3124] font-medium text-lg">
              Thank you for your purchase. Your order has been successfully placed.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mb-10">
            <div className="bg-white rounded-2xl p-6 border border-[#4D8D40]/20">
              <h3 className="font-bold text-[#1A3124] mb-4 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#4D8D40]" /> Shipping Details
              </h3>
              <p className="text-sm font-medium text-[#1A3124]">{currentAddress.fullName}</p>
              <p className="text-sm font-medium text-[#1A3124]">{currentAddress.email} | {currentAddress.phone}</p>
              <p className="text-sm text-[#1A3124] mt-2">{currentAddress.address}</p>
              <p className="text-sm text-[#1A3124]">{currentAddress.city}, {currentAddress.state} {currentAddress.zipCode}</p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-[#4D8D40]/20">
              <h3 className="font-bold text-[#1A3124] mb-4 flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#4D8D40]" /> Payment & Summary
              </h3>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-[#1A3124]">Payment Method:</span>
                <span className="text-sm font-bold text-[#1A3124]">
                  {paymentMethod === "UPI" ? "UPI" : paymentMethod === "CARD" ? "Credit/Debit Card" : "Cash on Delivery"}
                </span>
              </div>
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#4D8D40]/20">
                <span className="text-sm text-[#1A3124]">Total Amount:</span>
                <span className="text-lg font-extrabold text-[#1A3124]">{formatPrice(total)}</span>
              </div>
              
              {isDirectBuy && (
                <div className="flex items-center gap-3">
                  {productInfo.imageUrl ? (
                    <img src={productInfo.imageUrl} alt="Product" className="w-12 h-12 rounded-lg object-cover bg-slate-200" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-slate-200 flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5 text-[#4D8D40]" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-[#1A3124] line-clamp-1">{productInfo.title}</p>
                    <p className="text-xs font-semibold text-[#1A3124]">Qty: 1</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-center">
            <Button 
              onClick={() => navigate("/")}
              className="w-full sm:w-1/2 h-14 rounded-2xl bg-[#1A3124] hover:bg-[#1A3124] font-bold text-sm tracking-widest uppercase shadow-lg shadow-[#1A3124]/20"
            >
              Return to Marketplace
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#4D8D40] mb-8">
        <span className="cursor-pointer hover:text-[#1A3124]" onClick={() => navigate("/")}>Home</span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-[#1A3124]">Checkout</span>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 xl:col-span-8 space-y-8">
          <div>
            <h1 className="text-3xl font-extrabold text-[#1A3124] mb-6 tracking-tight">Secure Checkout</h1>
            <div className="bg-[#F9FBF7] rounded-[32px] p-8 shadow-xl shadow-slate-200/40 border border-[#4D8D40]/20">
              <div className="flex items-center gap-3 mb-6">
                <MapPin className="h-5 w-5 text-[#1A3124]" />
                <h2 className="text-xl font-bold text-[#1A3124]">Shipping Details</h2>
              </div>
              
              <div className="flex gap-4 mb-8">
                <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${addressType === "OWN" ? "border-[#4D8D40] bg-[#1A3124]/5" : "border-[#4D8D40] hover:border-[#4D8D40]"}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <input type="radio" name="addressType" checked={addressType === "OWN"} onChange={() => handleAddressTypeChange("OWN")} className="accent-[#1A3124]" />
                    <span className="font-bold text-[#1A3124]">Own Address</span>
                  </div>
                  <p className="text-xs text-[#1A3124] font-medium ml-5">Auto-filled with account details</p>
                </label>
                
                <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${addressType === "OTHER" ? "border-[#4D8D40] bg-[#1A3124]/5" : "border-[#4D8D40] hover:border-[#4D8D40]"}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <input type="radio" name="addressType" checked={addressType === "OTHER"} onChange={() => handleAddressTypeChange("OTHER")} className="accent-[#1A3124]" />
                    <span className="font-bold text-[#1A3124]">Other Address</span>
                  </div>
                  <p className="text-xs text-[#1A3124] font-medium ml-5">Ship to a different location</p>
                </label>
              </div>
              
              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">Full Name</Label>
                    <Input id="fullName" name="fullName" required value={currentAddress.fullName} onChange={handleChange} className="h-12 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">Email Address</Label>
                    <Input id="email" type="email" name="email" required value={currentAddress.email} onChange={handleChange} className="h-12 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">Phone Number</Label>
                  <Input id="phone" type="tel" name="phone" required value={currentAddress.phone} onChange={handleChange} className="h-12 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">Street Address</Label>
                  <Input id="address" name="address" required value={currentAddress.address} onChange={handleChange} className="h-12 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" placeholder="House number and street name" />
                </div>

                <div className="grid sm:grid-cols-3 gap-5">
                  <div className="space-y-2 sm:col-span-1">
                    <Label htmlFor="city" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">City</Label>
                    <Input id="city" name="city" required value={currentAddress.city} onChange={handleChange} className="h-12 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                  </div>
                  <div className="space-y-2 sm:col-span-1">
                    <Label htmlFor="state" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">State</Label>
                    <Input id="state" name="state" required value={currentAddress.state} onChange={handleChange} className="h-12 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                  </div>
                  <div className="space-y-2 sm:col-span-1">
                    <Label htmlFor="zipCode" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">ZIP Code</Label>
                    <Input id="zipCode" name="zipCode" required value={currentAddress.zipCode} onChange={handleChange} className="h-12 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-[#4D8D40]/20">
                  <input 
                    type="checkbox" 
                    id="setDefault" 
                    checked={setAsDefault} 
                    onChange={(e) => setSetAsDefault(e.target.checked)} 
                    className="h-4 w-4 rounded border-slate-300 text-[#1A3124] focus:ring-[#1A3124] accent-[#1A3124]" 
                  />
                  <label htmlFor="setDefault" className="text-xs font-bold uppercase tracking-widest text-[#1A3124] cursor-pointer hover:text-[#1A3124] transition-colors">
                    Set this as a default inputs & also in profile details page
                  </label>
                </div>
              </form>
            </div>
          </div>
          
          <div className="bg-[#F9FBF7] rounded-[32px] p-8 shadow-xl shadow-slate-200/40 border border-[#4D8D40]/20">
            <div className="flex items-center gap-3 mb-6">
              <CreditCard className="h-5 w-5 text-[#1A3124]" />
              <h2 className="text-xl font-bold text-[#1A3124]">Payment Method</h2>
            </div>
            
            <div className="space-y-4">
              <label className={`p-4 border-2 rounded-2xl flex flex-col cursor-pointer transition-all ${paymentMethod === "UPI" ? "border-[#4D8D40] bg-white" : "border-[#4D8D40]/30 hover:border-[#4D8D40]"}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input type="radio" name="payment" checked={paymentMethod === "UPI"} onChange={() => setPaymentMethod("UPI")} className="accent-[#1A3124] w-4 h-4" />
                    <span className="font-bold text-[#1A3124]">UPI</span>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#4D8D40]">Fast</span>
                </div>
              </label>
              
              <label className={`p-4 border-2 rounded-2xl flex flex-col cursor-pointer transition-all ${paymentMethod === "CARD" ? "border-[#4D8D40] bg-white" : "border-[#4D8D40]/30 hover:border-[#4D8D40]"}`}>
                <div className="flex items-center gap-3 mb-2">
                  <input type="radio" name="payment" checked={paymentMethod === "CARD"} onChange={() => setPaymentMethod("CARD")} className="accent-[#1A3124] w-4 h-4" />
                  <span className="font-bold text-[#1A3124]">Credit / Debit Card</span>
                </div>
                {paymentMethod === "CARD" && (
                  <div className="mt-4 space-y-4 pl-7">
                    <div className="space-y-2">
                      <Label htmlFor="cardNumber" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">Card Number</Label>
                      <Input id="cardNumber" name="cardNumber" value={cardDetails.cardNumber} onChange={handleCardChange} placeholder="0000 0000 0000 0000" maxLength={19} className="h-10 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="validThru" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">Valid Thru</Label>
                        <Input id="validThru" name="validThru" value={cardDetails.validThru} onChange={handleCardChange} placeholder="MM/YY" maxLength={5} className="h-10 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cvv" className="text-xs font-bold uppercase tracking-widest text-[#1A3124]">CVV</Label>
                        <Input id="cvv" name="cvv" type="password" value={cardDetails.cvv} onChange={handleCardChange} placeholder="123" maxLength={4} className="h-10 rounded-xl bg-white border-[#4D8D40]/30 text-[#1A3124] font-semibold" />
                      </div>
                    </div>
                  </div>
                )}
              </label>

              <label className={`p-4 border-2 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${paymentMethod === "COD" ? "border-[#4D8D40] bg-white" : "border-[#4D8D40]/30 hover:border-[#4D8D40]"}`}>
                <div className="flex items-center gap-3">
                  <input type="radio" name="payment" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} className="accent-[#1A3124] w-4 h-4" />
                  <span className="font-bold text-[#1A3124]">Cash on Delivery</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <div className="bg-[#F9FBF7] rounded-[32px] p-8 shadow-2xl shadow-slate-200/50 border border-[#4D8D40]/20 sticky top-[96px]">
            <h2 className="text-xl font-bold text-[#1A3124] mb-6">Order Summary</h2>
            
            {isDirectBuy ? (
              <div className="flex gap-4 mb-6 pb-6 border-b border-[#4D8D40]/25">
                {productInfo.imageUrl ? (
                  <img src={productInfo.imageUrl} alt="Product" className="w-16 h-16 rounded-xl object-cover bg-[#F4F7EE]" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#F4F7EE] flex items-center justify-center">
                    <span className="text-2xl">📦</span>
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-[#1A3124] line-clamp-1">{productInfo.title}</h3>
                  <p className="text-xs text-[#1A3124] font-medium mt-1">Qty: 1</p>
                  <p className="font-extrabold text-[#1A3124] mt-1">{formatPrice(productInfo.price)}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#1A3124] mb-6 font-medium italic">Cart items will appear here...</p>
            )}

            <div className="space-y-4 text-sm font-medium text-[#1A3124] mb-6 border-b border-[#4D8D40]/25 pb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-[#1A3124]">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Shipping</span>
                <span className="font-bold text-[#1A3124]">Free</span>
              </div>
            </div>

            <div className="flex justify-between items-center mb-8">
              <span className="text-lg font-bold text-[#1A3124]">Total</span>
              <span className="text-3xl font-extrabold text-[#1A3124] tracking-tighter">{formatPrice(total)}</span>
            </div>

            <Button 
              type="submit" 
              form="checkout-form"
              disabled={isProcessing || total === 0}
              className="w-full h-16 rounded-2xl bg-[#1A3124] hover:bg-[#1A3124]/90 font-black text-white text-sm tracking-[0.1em] uppercase shadow-lg shadow-[#1A3124]/20 transition-all active:scale-95"
            >
              {isProcessing ? "Processing..." : "Place Order Now"}
            </Button>
            
            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-[#4D8D40] mt-4">
              Protected by SSL Encryption
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
