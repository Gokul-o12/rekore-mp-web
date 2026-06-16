import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { authApi } from "@/api/auth.api";
import { ShieldAlert, Mail, Phone, Info, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface VerificationGuardProps {
  children: React.ReactNode;
}

export function VerificationGuard({ children }: VerificationGuardProps) {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const navigate = useNavigate();
  
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  if (!user) return null; // Let standard auth handling handle redirecting to login

  const isVerified = user.emailVerified && user.phoneVerified;
  
  if (isVerified) {
    return <>{children}</>;
  }

  const handleSendOtp = async () => {
    setLoading(true);
    try {
      await authApi.resendOtp(user.email);
      toast.success("Verification code sent to your email!");
      setShowOtp(true);
      setResendCooldown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to send verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim() || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit verification code");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({
        email: user.email,
        otp: otp.trim(),
      });
      if (res.success && res.data) {
        setUser(res.data);
        toast.success("Account successfully verified!");
      } else {
        toast.error(res.message || "Verification failed");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 bg-[#E5EDC4]/30">
      <Card className="w-full max-w-[480px] shadow-[0_20px_50px_-20px_rgba(26, 49, 36,0.2)] border-[#4D8D40]/10 rounded-2xl bg-[#E5EDC4] overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        <CardContent className="p-8 text-center space-y-6">
          <div className="flex items-center gap-2 text-[#4D8D40] font-bold uppercase tracking-widest text-[10px] mb-2 self-start cursor-pointer hover:text-[#1A3124] transition-colors" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Go Back</span>
          </div>

          <div className="mx-auto w-16 h-16 rounded-3xl bg-amber-50 flex items-center justify-center text-amber-500 border border-amber-100 shadow-sm">
            <ShieldAlert className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-[#1A3124] tracking-tight">Verification Required</h2>
            <p className="text-[#1A3124] text-xs leading-relaxed font-medium">
              You must verify your email and phone number to access full marketplace features like sourcing, creating listings, and ordering.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#E5EDC4]/80 border border-[#4D8D40] text-left text-xs space-y-3 font-semibold text-[#1A3124]">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#1A3124]" />
              <span>Email: <strong className="text-[#1A3124]">{user.email}</strong></span>
              {user.emailVerified ? (
                <span className="ml-auto text-[9px] bg-[#E5EDC4] text-[#4D8D40] px-2 py-0.5 rounded-full font-bold">Verified</span>
              ) : (
                <span className="ml-auto text-[9px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full font-bold">Pending</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#1A3124]" />
              <span>Phone: <strong className="text-[#1A3124]">{user.phone || "Not set"}</strong></span>
              {user.phoneVerified ? (
                <span className="ml-auto text-[9px] bg-[#E5EDC4] text-[#4D8D40] px-2 py-0.5 rounded-full font-bold">Verified</span>
              ) : (
                <span className="ml-auto text-[9px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full font-bold">Pending</span>
              )}
            </div>
          </div>

          {!showOtp ? (
            <Button
              onClick={handleSendOtp}
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#1A3124] font-black uppercase tracking-widest text-white shadow-lg hover:bg-[#1A3124] transition-all cursor-pointer"
            >
              {loading ? "Sending Code..." : "Verify Account Now"}
            </Button>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4 pt-2">
              <div className="space-y-2 text-left">
                <Label htmlFor="guard-otp" className="text-[10px] font-black uppercase tracking-widest text-[#1A3124]/70 ml-1">
                  Verification Code
                </Label>
                <Input
                  id="guard-otp"
                  placeholder="123456"
                  maxLength={6}
                  className="h-12 text-center text-xl font-black tracking-[0.5em] rounded-xl border-[#4D8D40] bg-[#E5EDC4] text-[#1A3124] focus:border-[#4D8D40] focus:ring-1 focus:ring-[#1A3124]"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                />
                <div className="flex items-center gap-1.5 mt-1 ml-1 text-[#4D8D40]">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  <span className="text-[9px] font-bold uppercase tracking-wider">
                    Check your email inbox or spam folder for the 6-digit OTP code.
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#1A3124] font-black uppercase tracking-widest text-white shadow-lg hover:bg-[#1A3124] transition-all cursor-pointer"
              >
                {loading ? "Verifying..." : "Confirm & Activate Account"}
              </Button>

              <div className="flex flex-col items-center gap-1.5 pt-2">
                <span className="text-[10px] text-[#4D8D40] font-bold uppercase tracking-wider">Didn't receive the code?</span>
                <Button
                  variant="ghost"
                  type="button"
                  onClick={handleSendOtp}
                  disabled={resendCooldown > 0}
                  className="h-auto py-1 font-black uppercase tracking-widest text-xs text-[#1A3124] hover:text-[#1A3124] hover:bg-transparent"
                >
                  {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : "Resend Code"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
