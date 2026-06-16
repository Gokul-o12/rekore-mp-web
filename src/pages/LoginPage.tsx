import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { authApi } from "@/api/auth.api";
import { useAuthStore } from "@/store/auth.store";
import { Logo } from "@/components/shared/Logo";

// ----------------------------------------------------------------------
// IMPORT YOUR LOCAL IMAGE HERE:
// Ensure your image file is placed inside the src/assets/ folder.
// ----------------------------------------------------------------------
import wasteSortingIllustration from "@/assets/Login-1.png"; 

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // OTP Fallback State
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
    if (!email.trim() || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.login({ email: email.trim().toLowerCase(), password });
      if (res.success && res.data) {
        setUser(res.data);
        toast.success(`Welcome back, ${res.data.firstName}!`);
        navigate(redirect);
      } else {
        toast.error(res.message || "Login failed");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || "Invalid credentials";
      if (errMsg.toLowerCase().includes("verify")) {
        toast.warning("Your email address is not verified yet. Sending verification code...");
        try {
          await authApi.resendOtp(email.trim().toLowerCase());
          setShowOtp(true);
          setResendCooldown(60);
        } catch (resendErr: any) {
          toast.error("Failed to send verification code. Please try again.");
        }
      } else {
        toast.error(errMsg);
      }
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
    // Changed min-h-screen to lg:h-screen to strictly lock height on desktop
    <div className="w-full min-h-screen lg:h-screen bg-white flex flex-col lg:flex-row overflow-hidden font-sans">
      
      {/* ---------------------------------------------------------------------- */}
      {/* LEFT COLUMN: Branding & Illustration */}
      {/* ---------------------------------------------------------------------- */}
      <div className="hidden lg:flex flex-col justify-center items-center w-[55%] xl:w-[60%] h-full relative bg-white gap-8 xl:gap-12"> 

        {/* Logo and Marketplace Text */}
        <div className="flex flex-col items-center z-10 mt-4 xl:mt-8">
          <Logo size="3xl" className="w-[280px] xl:w-[320px] mb-1" />
          <span className="text-[20px] xl:text-[24px] font-light text-black tracking-[0.6em] ml-4">
            Marketplace
          </span>
        </div>

        {/* Illustration */}
        <div className="w-full relative flex justify-center items-end shrink-0 z-10">
          {/* Light Green Base Block */}
          <div className="absolute bottom-0 w-[120%] h-[35%] bg-[#EEF3EB] rounded-t-[2.5rem] z-0"></div>

          {/* Local Illustration Image */}
          <img
            src={wasteSortingIllustration}
            alt="Rekore waste sorting - organic, plastic, paper, glass, e-waste"
            className="w-[85%] max-w-[800px] object-contain z-10 relative"
            style={{ marginBottom: '-2px' }} 
            onError={(e) => {
               e.currentTarget.style.display = 'none';
               console.warn("Illustration image failed to load. Check the import path.");
            }}
          />
        </div>

      </div>

      {/* ---------------------------------------------------------------------- */}
      {/* RIGHT COLUMN: Auth Form */}
      {/* ---------------------------------------------------------------------- */}
      {/* Locked to h-full, hidden overflow on desktop, auto on mobile */}
      <div className="w-full lg:w-[45%] xl:w-[40%] h-full flex flex-col justify-center items-center p-6 lg:p-8 xl:p-12 z-20 bg-white overflow-y-auto lg:overflow-hidden">
        
        <div className="w-full max-w-[420px] flex flex-col">
          
          {/* Mobile-only Logo */}
          <Link to="/" className="lg:hidden flex flex-col items-center mb-6 mt-8">
            <Logo size="xl" className="mb-2" />
            <span className="text-sm font-light text-black tracking-[0.4em] ml-1">
              Marketplace
            </span>
          </Link>

          {/* Login Card */}
          <Card className="w-full shadow-sm border border-gray-200 rounded-[12px] bg-white">
            <CardContent className="p-6 sm:p-8 xl:p-10">
              {!showOtp ? (
                <>
                  {/* Tightened mb-8 to mb-6 */}
                  <div className="mb-6">
                    <h1 className="text-[28px] font-normal text-gray-900 mb-1">Sign in</h1>
                    <p className="text-gray-600 text-sm">Access your Rekore trade portal</p>
                  </div>

                  {/* Tightened space-y-5 to space-y-4 */}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email" className="text-sm font-normal text-gray-800">
                        Email or phone number
                      </Label>
                      <Input
                        id="login-email"
                        type="email"
                        className="h-12 rounded-lg border-0 bg-[#F0F4EF] text-gray-900 focus-visible:ring-1 focus-visible:ring-gray-300 shadow-none px-4"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="login-password" className="text-sm font-normal text-gray-800">
                          Password
                        </Label>
                        <Link to="#" className="text-sm font-normal text-gray-800 hover:text-gray-600 transition-colors">
                          Forget Password ?
                        </Link>
                      </div>
                      <Input
                        id="login-password"
                        type="password"
                        className="h-12 rounded-lg border-0 bg-[#F0F4EF] text-gray-900 focus-visible:ring-1 focus-visible:ring-gray-300 shadow-none px-4 text-xl tracking-widest"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-12 mt-2 rounded-lg bg-[#BDD848] text-black text-base font-normal hover:bg-[#A8C43E] transition-colors shadow-none"
                      disabled={loading}
                    >
                      {loading ? "Signing in..." : "Sign in"}
                    </Button>
                  </form>

                  {/* Tightened mt-6 to mt-5 */}
                  <div className="mt-5">
                    <p className="text-[11px] text-black text-center leading-relaxed px-2">
                      By Continuing , you agree to Rekore's conditions of use<br />and privacy notice
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-6 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowOtp(false)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-800 transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <span className="text-sm font-normal text-gray-800">Go back</span>
                  </div>

                  <div className="mb-6">
                    <h1 className="text-[28px] font-normal text-gray-900 mb-1">Verify Email</h1>
                    <p className="text-gray-600 text-sm">
                      We've sent a 6-digit verification code to <span className="font-medium text-gray-900">{email}</span>
                    </p>
                  </div>

                  <form onSubmit={handleVerifyOtp} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="verification-otp" className="text-sm font-normal text-gray-800">
                        Verification Code
                      </Label>
                      <Input
                        id="verification-otp"
                        maxLength={6}
                        className="h-14 text-center text-2xl tracking-[0.5em] rounded-lg border-0 bg-[#F0F4EF] text-gray-900 focus-visible:ring-1 focus-visible:ring-gray-300 shadow-none"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      />
                      <div className="flex items-center gap-1.5 mt-2">
                        <Info className="h-3 w-3 text-gray-500" />
                        <span className="text-xs text-gray-500">
                          Check your spam or junk folder if you don't see it.
                        </span>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-12 mt-2 rounded-lg bg-[#BDD848] text-black text-base font-normal hover:bg-[#A8C43E] transition-colors shadow-none"
                      disabled={verifying}
                    >
                      {verifying ? "Verifying..." : "Verify & Activate"}
                    </Button>
                  </form>

                  <div className="mt-6 flex flex-col items-center gap-2">
                    <span className="text-gray-600 text-xs">Didn't receive the code?</span>
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendCooldown > 0}
                      className="font-normal text-sm text-gray-900 hover:bg-gray-100 h-8"
                    >
                      {resendCooldown > 0 ? `Resend Code (${resendCooldown}s)` : "Resend Code"}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Create Account Section */}
          <div className="mt-6 text-center flex flex-col items-center w-full mb-8 lg:mb-0">
            <p className="text-sm text-gray-800 mb-3">New to Rekore ?</p>
            <Button
              className="w-full h-12 rounded-lg bg-[#1A3123] text-white text-base font-normal hover:bg-[#122519] transition-colors shadow-none"
              onClick={() => navigate(`/register?redirect=${redirect}`)}
            >
              Create your Account
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}