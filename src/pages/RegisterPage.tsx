import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Info, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { authApi } from "@/api/auth.api";
import { useAuthStore } from "@/store/auth.store";
import { Logo } from "@/components/shared/Logo";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const validateEmailClient = (val: string) => {
    if (!val) {
      setEmailError("");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError("Invalid email format (e.g. name@company.com)");
      return;
    }
    const domain = val.trim().toLowerCase().split("@")[1];
    const blacklisted = [
      "yopmail.com", "mailinator.com", "tempmail.com", "dispostable.com", 
      "guerrillamail.com", "10minutemail.com", "trashmail.com", "getairmail.com",
      "sharklasers.com", "guerrillamailblock.com", "guerrillamail.net", "guerrillamail.org"
    ];
    if (blacklisted.includes(domain)) {
      setEmailError("Disposable/unsecured email domains are not allowed.");
      return;
    }
    setEmailError("");
  };

  const validatePhoneClient = (val: string) => {
    if (!val) {
      setPhoneError("");
      return;
    }
    const cleaned = val.replace(/\D/g, "");
    if (cleaned.length !== 10) {
      setPhoneError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setPhoneError("Indian phone numbers must start with 6, 7, 8 or 9.");
      return;
    }

    if (/^(\d)\1{9}$/.test(cleaned)) {
      setPhoneError("Phone number cannot consist of repeated identical digits.");
      return;
    }

    const sequentialUp = "0123456789";
    const sequentialDown = "9876543210";
    if (sequentialUp.includes(cleaned) || sequentialDown.includes(cleaned)) {
      setPhoneError("Phone number cannot consist of sequential digits.");
      return;
    }

    setPhoneError("");
  };

  // OTP Wizard State
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const redirect = searchParams.get("redirect") || "/";

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password.trim()
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    if (emailError || phoneError) {
      toast.error("Please resolve the validation errors first.");
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });
      if (res.success) {
        toast.success("Verification code sent to your email!");
        setShowOtp(true);
        setResendCooldown(60);
      } else {
        toast.error(res.message || "Registration failed");
      }
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Registration failed");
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

    setVerifying(true);
    try {
      const res = await authApi.verifyOtp({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });
      if (res.success && res.data) {
        setUser(res.data);
        toast.success(`Welcome, ${res.data.firstName}! Your account is now active.`);
        navigate(redirect);
      } else {
        toast.error(res.message || "Verification failed");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Verification failed");
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    try {
      await authApi.resendOtp(email.trim().toLowerCase());
      toast.success("A new verification code has been sent!");
      setResendCooldown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to resend code");
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center py-12 px-4">
      {/* Logo */}
      <Link to="/" className="mb-8 flex items-center gap-3 group">
        <div className="flex flex-col">
          <Logo size="xl" />
          <span className="text-[10px] font-bold text-[#1A3124]/60 uppercase tracking-[0.3em] mt-1 ml-0.5">Marketplace</span>
        </div>
      </Link>

      {/* Register Card */}
      <Card className="w-full max-w-[450px] shadow-[0_20px_50px_-20px_rgba(26, 49, 36,0.2)] border-[#4D8D40]/10 rounded-2xl bg-[#F9FBF7] overflow-hidden">
        <CardContent className="p-8">
          {!showOtp ? (
            // REGISTRATION FORM
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-black text-[#1A3124] tracking-tight">Create Account</h1>
                <p className="text-[#1A3124] text-sm mt-2 font-medium">Join India's most trusted trade network</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-first-name" className="text-[11px] font-black uppercase tracking-widest text-[#1A3124]/70 ml-1">First Name</Label>
                    <Input
                      id="reg-first-name"
                      placeholder="First name"
                      className="h-12 rounded-xl border-[#4D8D40]/40 bg-white text-[#1A3124] focus:border-[#4D8D40] focus:ring-1 focus:ring-[#1A3124]"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-last-name" className="text-[11px] font-black uppercase tracking-widest text-[#1A3124]/70 ml-1">Last Name</Label>
                    <Input
                      id="reg-last-name"
                      placeholder="Last name"
                      className="h-12 rounded-xl border-[#4D8D40]/40 bg-white text-[#1A3124] focus:border-[#4D8D40] focus:ring-1 focus:ring-[#1A3124]"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="reg-phone" className="text-[11px] font-black uppercase tracking-widest text-[#1A3124]/70 ml-1">Mobile number</Label>
                  <Input
                    id="reg-phone"
                    type="tel"
                    placeholder="Enter 10-digit number"
                    className={`h-12 rounded-xl border-[#4D8D40]/40 bg-white text-[#1A3124] focus:ring-1 ${phoneError ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "focus:border-[#4D8D40] focus:ring-[#1A3124]"}`}
                    value={phone}
                    onChange={(e) => {
                      const cleanedVal = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setPhone(cleanedVal);
                      validatePhoneClient(cleanedVal);
                    }}
                    maxLength={10}
                  />
                  {phoneError && (
                    <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider mt-1 ml-1">{phoneError}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reg-email" className="text-[11px] font-black uppercase tracking-widest text-[#1A3124]/70 ml-1">Email Address</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    placeholder="name@company.com"
                    className={`h-12 rounded-xl border-[#4D8D40]/40 bg-white text-[#1A3124] focus:ring-1 ${emailError ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "focus:border-[#4D8D40] focus:ring-[#1A3124]"}`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      validateEmailClient(e.target.value);
                    }}
                    autoComplete="email"
                  />
                  {emailError && (
                    <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider mt-1 ml-1">{emailError}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reg-password" className="text-[11px] font-black uppercase tracking-widest text-[#1A3124]/70 ml-1">Password</Label>
                  <Input
                    id="reg-password"
                    type="password"
                    placeholder="At least 6 characters"
                    className="h-12 rounded-xl border-[#4D8D40]/40 bg-white text-[#1A3124] focus:border-[#4D8D40] focus:ring-1 focus:ring-[#1A3124]"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <div className="flex items-center gap-1.5 mt-1.5 ml-1">
                     <Info className="h-3 w-3 text-[#4D8D40]" />
                     <span className="text-[10px] text-[#4D8D40] font-bold uppercase tracking-wider">Passwords must be at least 6 characters.</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#1A3124] font-black uppercase tracking-widest text-white shadow-lg hover:bg-[#1A3124] transition-all active:scale-[0.98]"
                    disabled={loading}
                  >
                    {loading ? "Creating account..." : "Create Account"}
                  </Button>
                </div>
              </form>

              <div className="mt-8 pt-6 border-t border-[#4D8D40]">
                <p className="text-[11px] text-[#1A3124] text-center leading-relaxed font-medium">
                  By creating an account, you agree to Rekore's <span className="text-[#1A3124] font-bold hover:underline cursor-pointer">Conditions of Use</span> and <span className="text-[#1A3124] font-bold hover:underline cursor-pointer">Privacy Notice</span>.
                </p>
              </div>

              <Separator className="my-6" />

              <div className="text-center">
                 <span className="text-sm font-bold text-[#4D8D40] uppercase tracking-widest">Already have an account?</span>{" "}
                 <Link to={`/login?redirect=${redirect}`} className="text-[#1A3124] font-black uppercase tracking-widest hover:underline inline-flex items-center gap-1 ml-2 text-sm">
                   Sign in <ChevronRight className="h-4 w-4" />
                 </Link>
              </div>
            </>
          ) : (
            // OTP VERIFICATION WIZARD
            <>
              <div className="mb-6 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowOtp(false)}
                  className="p-1.5 rounded-lg hover:bg-[#1A3124]/5 text-[#1A3124] transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-black uppercase tracking-widest text-[#1A3124]/70">Go back</span>
              </div>

              <div className="mb-8">
                <h1 className="text-3xl font-black text-[#1A3124] tracking-tight">Verify Email</h1>
                <p className="text-[#1A3124] text-sm mt-2 font-medium">
                  We've sent a 6-digit verification code to <span className="font-bold text-[#1A3124]">{email}</span>
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="verification-otp" className="text-[11px] font-black uppercase tracking-widest text-[#1A3124]/70 ml-1">
                    Verification Code
                  </Label>
                  <Input
                    id="verification-otp"
                    placeholder="123456"
                    maxLength={6}
                    className="h-14 text-center text-2xl font-black tracking-[0.5em] rounded-xl border-[#4D8D40]/40 bg-white text-[#1A3124] focus:border-[#4D8D40] focus:ring-1 focus:ring-[#1A3124]"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  />
                  <div className="flex items-center gap-1.5 mt-1.5 ml-1">
                     <Info className="h-3 w-3 text-[#4D8D40]" />
                     <span className="text-[10px] text-[#4D8D40] font-bold uppercase tracking-wider">
                       Check your spam or junk folder if you don't see it.
                     </span>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-[#1A3124] font-black uppercase tracking-widest text-white shadow-lg hover:bg-[#1A3124] transition-all active:scale-[0.98]"
                  disabled={verifying}
                >
                  {verifying ? "Verifying..." : "Verify & Activate"}
                </Button>
              </form>

              <div className="mt-8 pt-6 border-t border-[#4D8D40] flex flex-col items-center gap-2">
                <span className="text-[#4D8D40] text-xs font-bold uppercase tracking-wider">
                  Didn't receive the code?
                </span>
                <Button
                  variant="ghost"
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0}
                  className="font-black uppercase tracking-widest text-sm text-[#1A3124] hover:text-[#1A3124] hover:bg-[#1A3124]/5"
                >
                  {resendCooldown > 0
                    ? `Resend Code (${resendCooldown}s)`
                    : "Resend Code"}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
