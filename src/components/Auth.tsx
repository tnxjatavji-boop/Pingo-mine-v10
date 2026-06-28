import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Gem,
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { toast } from "./Toast";
import { InstallApp } from "./InstallApp";
import { getApiUrl } from "../apiConfig";

export function Auth({ onLogin }: { onLogin: (userId: string) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [referralCode, setReferralCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("ref") || "";
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) {
      toast("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = isLogin ? "/api/login" : "/api/register";
      const res = await fetch(getApiUrl(endpoint), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, referralCode }),
      });
      const data = await res.json();

      if (data.success) {
        toast(
          isLogin
            ? "Authentication Successful"
            : "Account Initiated (Bonus ₹97 Credited)",
        );
        setTimeout(() => onLogin(data.userId), 500);
      } else {
        toast(data.message || "Authentication Failed");
      }
    } catch (e) {
      toast("Network error. Try again.");
    }
    setIsLoading(false);
  };

  return (
    <div className="w-full max-w-md relative z-10 px-5">
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center mb-10"
      >
        <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.3)] mb-6 border border-indigo-200">
          <Gem size={40} className="text-white" />
        </div>
        <h1 className="font-display text-4xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 uppercase pb-1 text-center drop-shadow-sm">
          Pingo
        </h1>
        <p className="text-indigo-600/80 text-[10px] mt-2 font-bold tracking-[0.2em] uppercase flex items-center gap-2">
          <Sparkles size={12} className="text-indigo-500" /> Premium Mining
          Protocol
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
        className="glass-light rounded-3xl p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="flex border-b border-slate-200 mb-8 relative z-10">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 pb-4 text-xs font-bold transition-all duration-300 uppercase tracking-wider relative ${isLogin ? "text-indigo-600" : "text-slate-400 hover:text-slate-600 cursor-pointer"}`}
          >
            Sign In
            {isLogin && (
              <motion.div
                layoutId="auth-tab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            className={`flex-1 pb-4 text-xs font-bold transition-all duration-300 uppercase tracking-wider relative ${!isLogin ? "text-indigo-600" : "text-slate-400 hover:text-slate-600 cursor-pointer"}`}
          >
            Register
            {!isLogin && (
              <motion.div
                layoutId="auth-tab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"
              />
            )}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div
                key="name"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden space-y-4"
              >
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <UserIcon size={18} className="text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Username"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/50 border border-slate-200 text-slate-800 py-4 pl-11 pr-4 rounded-xl outline-none focus:border-indigo-500/50 focus:bg-white transition-all placeholder:text-slate-400 font-medium text-sm shadow-inner"
                  />
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Sparkles size={18} className="text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Referral Code (Optional)"
                    value={referralCode}
                    onChange={(e) =>
                      setReferralCode(e.target.value.toUpperCase())
                    }
                    className="w-full bg-white/50 border border-slate-200 text-slate-800 py-4 pl-11 pr-4 rounded-xl outline-none focus:border-indigo-500/50 focus:bg-white transition-all placeholder:text-slate-400 font-medium text-sm shadow-inner"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail size={18} className="text-slate-400" />
            </div>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/50 border border-slate-200 text-slate-800 py-4 pl-11 pr-4 rounded-xl outline-none focus:border-indigo-500/50 focus:bg-white transition-all placeholder:text-slate-400 font-medium text-sm shadow-inner"
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock size={18} className="text-slate-400" />
            </div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/50 border border-slate-200 text-slate-800 py-4 pl-11 pr-4 rounded-xl outline-none focus:border-indigo-500/50 focus:bg-white transition-all placeholder:text-slate-400 font-medium text-sm shadow-inner"
            />
          </div>

          {isLogin && (
            <div className="text-right">
              <button
                type="button"
                className="text-[10px] uppercase tracking-widest text-slate-500 hover:text-indigo-600 font-bold transition-colors cursor-pointer"
              >
                Recover Access
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4.5 mt-4 rounded-xl border-none bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all uppercase tracking-widest cursor-pointer disabled:opacity-50 shadow-[0_0_20px_rgba(99,102,241,0.3)]"
          >
            {isLoading
              ? "Processing..."
              : isLogin
                ? "Authenticate"
                : "Initialize Account"}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="mt-8 text-center flex flex-col gap-4"
      >
        <div className="flex items-center justify-center gap-4 text-[10px] text-slate-500 font-bold tracking-widest uppercase">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-indigo-500" /> 256-bit Secure
          </div>
          <div className="w-px h-3 bg-slate-300"></div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-500" /> Provably
            Fair
          </div>
        </div>
        
        <div className="w-full max-w-xs mx-auto pt-2">
          <InstallApp />
        </div>
      </motion.div>
    </div>
  );
}
