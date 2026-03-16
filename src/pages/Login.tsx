import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, ArrowLeft, Zap, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ScrollingBackground from "@/components/ScrollingBackground";

type AuthMethod = "select" | "email" | "phone" | "verify" | "register";

const letterVariants = {
  hidden: { opacity: 0, y: 40, rotateX: -90 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: {
      delay: 0.3 + i * 0.08,
      duration: 0.6,
      type: "spring" as const,
      stiffness: 120,
    },
  }),
};

const Login = () => {
  const [method, setMethod] = useState<AuthMethod>("select");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleEmailOtp = async () => {
    if (!email.trim()) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ email });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Check your email for the verification code!");
      setMethod("verify");
    }
  };

  const handlePhoneOtp = async () => {
    if (!phone.trim()) return;
    setLoading(true);
    const formattedPhone = phone.startsWith("+") ? phone : `+91${phone}`;
    const { error } = await supabase.auth.signInWithOtp({ phone: formattedPhone });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("OTP sent to your phone!");
      setMethod("verify");
    }
  };

  const handleVerify = async () => {
    if (!otp.trim()) return;
    setLoading(true);
    const verifyPayload = email
      ? { email, token: otp, type: "email" as const }
      : { phone: phone.startsWith("+") ? phone : `+91${phone}`, token: otp, type: "sms" as const };

    const { error } = await supabase.auth.verifyOtp(verifyPayload);
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Welcome to RideWise!");
      navigate("/");
    }
  };

  const handleSocialLogin = (provider: string) => {
    toast.info(`${provider} login coming soon! Use email or phone for now.`);
  };

  const socialProviders = [
    { name: "Uber", colors: "bg-emerald-600 hover:bg-emerald-700 text-white", textColor: "text-white" },
    { name: "Ola", colors: "bg-emerald-600 hover:bg-emerald-700 text-white", textColor: "text-white" },
    { name: "Rapido", colors: "bg-emerald-600 hover:bg-emerald-700 text-white", textColor: "text-white" },
  ];

  return (
    <>
      <ScrollingBackground />
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary-foreground" />
              </div>
            </Link>
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-2 flex justify-center" style={{ perspective: "600px" }}>
              {"RideWise".split("").map((letter, i) => (
                <motion.span
                  key={i}
                  custom={i}
                  variants={letterVariants}
                  initial="hidden"
                  animate="visible"
                  className="text-gradient-primary inline-block"
                >
                  {letter}
                </motion.span>
              ))}
            </h1>
            <p className="text-muted-foreground">Sign in to compare rides and save money</p>
          </div>

        <div className="bg-card rounded-2xl border border-border shadow-card p-6">
          <AnimatePresence mode="wait">
            {method === "select" && (
              <motion.div
                key="select"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-3"
              >
                <button
                  onClick={() => setMethod("email")}
                  className="w-full flex items-center gap-3 p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-display font-semibold text-foreground">Continue with Email</p>
                    <p className="text-xs text-muted-foreground">We'll send a verification code</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </button>

                <button
                  onClick={() => setMethod("phone")}
                  className="w-full flex items-center gap-3 p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-accent" />
                  </div>
                  <div className="flex-1">
                    <p className="font-display font-semibold text-foreground">Continue with Phone</p>
                    <p className="text-xs text-muted-foreground">We'll send an SMS with OTP</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-card px-3 text-muted-foreground">or continue with</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {socialProviders.map((p) => (
                    <motion.button
                      key={p.name}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSocialLogin(p.name)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl ${p.colors} transition-all border border-border`}
                    >
                      <span className={`text-sm font-display font-bold ${p.textColor}`}>{p.name}</span>
                    </motion.button>
                  ))}
                </div>

                <p className="text-center text-xs text-muted-foreground mt-4">
                  Don't have an account?{" "}
                  <button onClick={() => setMethod("register")} className="text-primary hover:underline font-medium">
                    Register
                  </button>
                </p>
              </motion.div>
            )}

            {method === "email" && (
              <motion.div
                key="email"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <button onClick={() => setMethod("select")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-secondary rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleEmailOtp}
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground font-display font-semibold py-3 rounded-xl hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send Verification Code"}
                </motion.button>
              </motion.div>
            )}

            {method === "phone" && (
              <motion.div
                key="phone"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <button onClick={() => setMethod("select")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Phone number</label>
                  <div className="flex gap-2">
                    <div className="bg-secondary rounded-xl py-3 px-4 text-foreground text-sm font-medium">+91</div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="9876543210"
                      maxLength={10}
                      className="flex-1 bg-secondary rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePhoneOtp}
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground font-display font-semibold py-3 rounded-xl hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send OTP"}
                </motion.button>
              </motion.div>
            )}

            {method === "verify" && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <button onClick={() => setMethod(email ? "email" : "phone")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <div className="text-center mb-2">
                  <p className="text-sm text-muted-foreground">
                    Enter the code sent to{" "}
                    <span className="text-foreground font-medium">{email || `+91${phone}`}</span>
                  </p>
                </div>
                <div>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                    className="w-full bg-secondary rounded-xl py-4 px-4 text-foreground text-center text-2xl font-display tracking-[0.5em] placeholder:text-muted-foreground placeholder:text-base placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleVerify}
                  disabled={loading || otp.length < 6}
                  className="w-full bg-primary text-primary-foreground font-display font-semibold py-3 rounded-xl hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {loading ? "Verifying..." : "Verify & Login"}
                </motion.button>
              </motion.div>
            )}

            {method === "register" && (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <button onClick={() => setMethod("select")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <h3 className="font-display font-bold text-lg text-foreground">Create your account</h3>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Full name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-secondary rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-secondary rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Phone number</label>
                  <div className="flex gap-2">
                    <div className="bg-secondary rounded-xl py-3 px-4 text-foreground text-sm font-medium">+91</div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="9876543210"
                      maxLength={10}
                      className="flex-1 bg-secondary rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleEmailOtp}
                  disabled={loading || !email.trim() || !name.trim()}
                  className="w-full bg-primary text-primary-foreground font-display font-semibold py-3 rounded-xl hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Create Account"}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
    </>
  );
};

export default Login;
