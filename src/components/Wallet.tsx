import { useState } from "react";
import { toast } from "./Toast";
import {
  Copy,
  ShieldCheck,
  ArrowDownToLine,
  ArrowUpRight,
  Activity,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getApiUrl } from "../apiConfig";

const DEPOSIT_UPIS = [
  "deepak.1922@superyes",
  "deepakbharati84@naviaxis",
  "rxnspark@oksbi",
];

const DEPOSIT_OPTIONS = [200, 500, 1000, 2000, 5000, 10000];

function maskUpi(upi: string) {
  if (!upi) return "";
  const parts = upi.split("@");
  if (parts.length < 2) return upi;
  const username = parts[0];
  const domain = parts[1];

  const maskedUsername =
    username.length > 2
      ? username[0] + "*".repeat(username.length - 2) + username[username.length - 1]
      : username[0] + "*";

  const maskedDomain =
    domain.length > 2
      ? domain[0] + "*".repeat(domain.length - 2) + domain[domain.length - 1]
      : domain[0] + "*";

  return `${maskedUsername}@${maskedDomain}`;
}

export function Wallet({ balance, userId, fetchBalance, wagerData }: any) {
  const [tab, setTab] = useState<"deposit" | "withdraw">("deposit");
  const [utr, setUtr] = useState("");
  const [amount, setAmount] = useState("");
  const [withdrawUpi, setWithdrawUpi] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [randomUpi, setRandomUpi] = useState("");

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast("Copied!");
  };

  const handleProceedToPay = () => {
    const amt = Number(amount);
    if (!amount || isNaN(amt) || amt < 200) {
      toast("Minimum deposit is ₹200");
      return;
    }
    if (amt > 20000) {
      toast("Maximum deposit is ₹20000");
      return;
    }
    const upi = DEPOSIT_UPIS[Math.floor(Math.random() * DEPOSIT_UPIS.length)];
    setRandomUpi(upi);
    setShowPaymentForm(true);
  };

  const verifyDeposit = async () => {
    if (utr.length < 10) {
      toast("Invalid Transaction ID (UTR)");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(getApiUrl("/api/deposit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, utr, amount: Number(amount) }),
      });
      const data = await res.json();
      if (data.success) {
        toast("Deposit submitted! Waiting for approval.");
        setUtr("");
        setAmount("");
        setShowPaymentForm(false);
      } else {
        toast(data.message || "Failed to submit");
      }
    } catch (e) {
      toast("Error submitting deposit");
    }
    setIsLoading(false);
  };

  const requestWithdrawal = async () => {
    if (!withdrawUpi) {
      toast("Enter your UPI ID");
      return;
    }
    const amt = Number(withdrawAmount);
    if (!withdrawAmount || isNaN(amt) || amt < 500) {
      toast("Minimum withdrawal is ₹500");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(getApiUrl("/api/withdraw"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, upi: withdrawUpi, amount: amt }),
      });
      const data = await res.json();
      if (data.success) {
        toast("Withdrawal requested! Amount deducted.");
        setWithdrawUpi("");
        setWithdrawAmount("");
        fetchBalance();
      } else {
        toast(data.message || "Failed to submit");
      }
    } catch (e) {
      toast("Error submitting withdrawal");
    }
    setIsLoading(false);
  };

  const wagerTarget = wagerData?.target || 0;
  const wagerCurrent = wagerData?.current || 0;
  const wagerRemaining = Math.max(0, wagerTarget - wagerCurrent);
  const wagerPercent =
    wagerTarget > 0 ? Math.min(100, (wagerCurrent / wagerTarget) * 100) : 100;

  return (
    <div className="w-full">
      <div className="flex glass-light p-1.5 rounded-2xl mb-6 relative z-10">
        <button
          onClick={() => setTab("deposit")}
          className={`flex-1 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all relative z-10 ${tab === "deposit" ? "text-indigo-600" : "text-slate-500 hover:text-slate-800"}`}
        >
          {tab === "deposit" && (
            <motion.div
              layoutId="wallet-tab"
              className="absolute inset-0 bg-indigo-50 border border-indigo-100 rounded-xl shadow-sm"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <ArrowDownToLine size={16} className="relative z-10" />{" "}
          <span className="relative z-10">Deposit</span>
        </button>
        <button
          onClick={() => setTab("withdraw")}
          className={`flex-1 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all relative z-10 ${tab === "withdraw" ? "text-purple-600" : "text-slate-500 hover:text-slate-800"}`}
        >
          {tab === "withdraw" && (
            <motion.div
              layoutId="wallet-tab"
              className="absolute inset-0 bg-purple-50 border border-purple-100 rounded-xl shadow-sm"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <ArrowUpRight size={16} className="relative z-10" />{" "}
          <span className="relative z-10">Withdraw</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab + (showPaymentForm ? "-form" : "")}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {tab === "deposit" ? (
            <>
              {!showPaymentForm ? (
                <div className="glass-light rounded-3xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl"></div>
                  <div className="mb-6 relative z-10">
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-3">
                      Select Deposit Amount (₹)
                    </label>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      {DEPOSIT_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setAmount(opt.toString())}
                          className={`py-3.5 rounded-xl font-bold text-sm transition-all border ${amount === opt.toString() ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm" : "bg-white border-slate-200 text-slate-600 hover:border-indigo-200"}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      placeholder="Custom Amount (Min 200, Max 20k)"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-white/50 border border-slate-200 text-slate-800 py-4 px-5 rounded-xl text-sm outline-none focus:border-indigo-500/50 focus:bg-white transition-colors placeholder:text-slate-400 font-medium shadow-inner"
                    />
                  </div>
                  <button
                    onClick={handleProceedToPay}
                    className="w-full py-4.5 rounded-xl border-none bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-bold cursor-pointer active:scale-[0.99] transition-transform uppercase tracking-widest shadow-[0_0_20px_rgba(99,102,241,0.3)] relative z-10"
                  >
                    Proceed to Pay
                  </button>
                </div>
              ) : (
                <div className="glass-light rounded-3xl p-6 relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl"></div>
                  <button
                    onClick={() => setShowPaymentForm(false)}
                    className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-6 hover:text-slate-800 transition-colors relative z-10 flex items-center gap-1"
                  >
                    &larr; Back to Amount
                  </button>

                  <div className="bg-white/60 border border-indigo-200 rounded-2xl p-6 text-center mb-6 relative overflow-hidden z-10 shadow-sm">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-70"></div>
                    <div className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2">
                      Pay exactly
                    </div>
                    <div className="text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600 mb-6 drop-shadow-sm">
                      ₹{amount}
                    </div>

                    <div className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2">
                      To UPI ID
                    </div>
                    <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-4 mb-5 shadow-inner">
                      <span className="font-medium text-slate-800 tracking-wide">
                        {maskUpi(randomUpi)}
                      </span>
                      <button
                        onClick={() => copyText(randomUpi)}
                        className="text-indigo-600 hover:text-indigo-700 transition-colors p-2 -mr-2 bg-indigo-50 rounded-lg"
                      >
                        <Copy size={16} />
                      </button>
                    </div>

                    <a
                      href={`upi://pay?pa=${randomUpi}&pn=Pingo&am=${amount}&cu=INR`}
                      className="block w-full py-3.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold active:scale-[0.99] transition-all uppercase tracking-widest"
                    >
                      Open UPI App to Pay
                    </a>
                  </div>

                  <div className="mb-6 relative z-10">
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-indigo-600 mb-3">
                      Enter UTR / Ref Number
                    </label>
                    <input
                      type="text"
                      placeholder="12-digit reference number"
                      value={utr}
                      onChange={(e) => setUtr(e.target.value)}
                      className="w-full bg-white/50 border border-indigo-200 text-slate-800 py-4 px-5 rounded-xl text-sm outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-400 font-medium shadow-inner"
                    />
                  </div>

                  <button
                    onClick={verifyDeposit}
                    disabled={isLoading}
                    className="w-full py-4.5 rounded-xl border-none bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-bold cursor-pointer active:scale-[0.99] transition-transform uppercase tracking-widest mb-6 disabled:opacity-50 shadow-[0_0_20px_rgba(16,185,129,0.3)] relative z-10"
                  >
                    {isLoading ? "Verifying..." : "Confirm Deposit"}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 uppercase tracking-widest font-bold relative z-10">
                    <ShieldCheck size={14} className="text-indigo-500" />
                    <span>End-to-End Encrypted</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="glass-light rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl"></div>

              <div className="bg-white/60 text-slate-700 p-6 rounded-2xl mb-8 border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden z-10 shadow-sm">
                {wagerRemaining > 0 && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-1000"
                      style={{ width: `${wagerPercent}%` }}
                    ></div>
                  </div>
                )}
                <span className="text-[10px] uppercase tracking-widest font-bold mb-2 text-slate-500">
                  Available Liquidity
                </span>
                <span className="text-4xl font-display font-bold text-slate-900 mb-2">
                  ₹{balance.toFixed(2)}
                </span>

                {wagerRemaining > 0 && (
                  <div className="mt-2 text-center bg-rose-50 border border-rose-200 rounded-xl p-3 text-rose-600 text-xs w-full">
                    <div className="font-bold uppercase tracking-widest text-[10px] mb-1.5 flex items-center justify-center gap-1.5">
                      <Activity size={12} /> Turnover Required
                    </div>
                    <div className="font-medium">
                      ₹{wagerRemaining.toFixed(2)} remaining
                    </div>
                  </div>
                )}
              </div>

              <div className="mb-5 relative z-10">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-3">
                  Withdraw Amount (₹)
                </label>
                <input
                  type="number"
                  placeholder="Amount (Min 500)"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full bg-white/50 border border-slate-200 text-slate-800 py-4 px-5 rounded-xl text-sm outline-none focus:border-purple-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium shadow-inner"
                />
              </div>
              <div className="mb-8 relative z-10">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-3">
                  Destination Endpoint (UPI)
                </label>
                <input
                  type="text"
                  placeholder="e.g. yourname@upi"
                  value={withdrawUpi}
                  onChange={(e) => setWithdrawUpi(e.target.value)}
                  className="w-full bg-white/50 border border-slate-200 text-slate-800 py-4 px-5 rounded-xl text-sm outline-none focus:border-purple-500 focus:bg-white transition-colors placeholder:text-slate-400 font-medium shadow-inner"
                />
              </div>

              <button
                onClick={requestWithdrawal}
                disabled={isLoading}
                className="w-full py-4.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 text-sm font-bold cursor-pointer active:scale-[0.99] transition-all uppercase tracking-widest disabled:opacity-50 relative z-10 shadow-sm"
              >
                {isLoading ? "Processing..." : "Execute Withdrawal"}
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
