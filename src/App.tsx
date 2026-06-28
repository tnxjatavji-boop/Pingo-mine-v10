/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Game } from "./components/Game";
import { Wallet } from "./components/Wallet";
import { Profile } from "./components/Profile";
import { Promotion } from "./components/Promotion";
import { History } from "./components/History";
import { Support } from "./components/Support";
import { BottomNav } from "./components/BottomNav";
import { ToastProvider, toast } from "./components/Toast";
import { Auth } from "./components/Auth";
import { User, Gem } from "lucide-react";
import { getApiUrl } from "./apiConfig";

export default function App() {
  const [userId, setUserId] = useState(
    () => localStorage.getItem("userId") || "",
  );
  const [isAuthenticated, setIsAuthenticated] = useState(!!userId);
  const [activePage, setActivePage] = useState<
    "game" | "promotion" | "wallet" | "profile" | "history" | "support"
  >("game");
  const [balance, setBalance] = useState(0);
  const [wagerData, setWagerData] = useState({ target: 0, current: 0 });
  const [balanceData, setBalanceData] = useState<any>(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [loadingSupport, setLoadingSupport] = useState(false);

  const handleLogin = (id: string) => {
    localStorage.setItem("userId", id);
    setUserId(id);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("userId");
    setUserId("");
    setIsAuthenticated(false);
    setIsBlocked(false);
  };

  const handleSupportClick = async () => {
    setLoadingSupport(true);
    try {
      const res = await fetch(getApiUrl("/api/support"));
      const data = await res.json();
      if (data.url) {
        window.open(data.url, "_blank");
      } else {
        toast("Support is currently offline. Please try again later.");
      }
    } catch (e) {
      console.error(e);
      toast("Support is currently offline. Please try again later.");
    } finally {
      setLoadingSupport(false);
    }
  };

  const fetchBalance = async () => {
    if (!isAuthenticated || !userId) return;
    try {
      const res = await fetch(
        getApiUrl(`/api/balance?userId=${encodeURIComponent(userId)}`),
      );
      const data = await res.json();
      if (data.error === "User not found") {
        handleLogout();
        return;
      }
      if (data.balance !== undefined) {
        setBalance(data.balance);
        setWagerData({ target: data.wagerTarget, current: data.wagerCurrent });
        setBalanceData(data);
      }
      if (data.isBlocked !== undefined) {
        setIsBlocked(data.isBlocked);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const updateBalanceServer = async (betAmount: number, winAmount: number) => {
    try {
      const res = await fetch(getApiUrl("/api/update_balance"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, betAmount, winAmount }),
      });
      const data = await res.json();
      if (data.balance !== undefined) {
        setBalance(data.balance);
        setWagerData({ target: data.wagerTarget, current: data.wagerCurrent });
      }
      if (data.isBlocked !== undefined) {
        setIsBlocked(data.isBlocked);
      }
      if (data.error) {
        toast(data.error);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const executeBet = (amount: number) => {
    setBalance((prev) => prev - amount);
    updateBalanceServer(amount, 0);
  };

  const executeWin = (amount: number) => {
    setBalance((prev) => prev + amount);
    updateBalanceServer(0, amount);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchBalance();
      const interval = setInterval(fetchBalance, 10000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, userId]);

  if (!isAuthenticated) {
    return (
      <div className="bg-slate-50 min-h-screen text-slate-800 font-sans selection:bg-indigo-500/30 overflow-hidden relative">
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[50%] bg-indigo-500/20 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[50%] bg-rose-500/10 rounded-full blur-[120px]"></div>
        </div>
        <ToastProvider />
        <div className="relative z-10 h-screen flex items-center justify-center">
          <Auth onLogin={handleLogin} />
        </div>
      </div>
    );
  }

  if (isBlocked) {
    return (
      <div className="bg-slate-900 min-h-screen text-slate-100 font-sans flex items-center justify-center p-5 relative overflow-hidden">
        <ToastProvider />
        {/* Glowing warning gradient in background */}
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-rose-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-amber-500/10 rounded-full blur-[120px]" />

        <div className="w-full max-w-md bg-slate-950/80 border border-rose-500/20 rounded-[32px] p-8 text-center shadow-2xl backdrop-blur-xl relative z-10">
          <div className="w-20 h-20 bg-gradient-to-br from-rose-500 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-rose-500/20 border-2 border-rose-400">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
          </div>

          <h2 className="text-2xl font-display font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-400 tracking-tight mb-3">
            Account Suspended
          </h2>

          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            Your account has been permanently suspended due to detection of abnormal win patterns, rapid betting, or suspicious activity. Multiple consecutive wins or extreme balance ratios are flagged by our anti-cheat system to ensure fair play.
          </p>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 mb-8 text-left space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Suspension Reason</span>
              <span className="text-rose-400 font-bold uppercase">Fair-Play Violation</span>
            </div>
            <div className="flex justify-between text-xs border-t border-slate-800/60 pt-2">
              <span className="text-slate-500">Security Code</span>
              <span className="text-slate-400 font-mono font-semibold">SEC_ERR_90x21</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleSupportClick}
              disabled={loadingSupport}
              className="w-full py-3.5 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-rose-500/10 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loadingSupport ? "Connecting..." : "Contact Support"}
            </button>
            <button
              onClick={handleLogout}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-400 font-bold rounded-xl text-sm transition-all cursor-pointer"
            >
              Logout Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans overflow-x-hidden pb-24 relative selection:bg-indigo-500/30">
      <ToastProvider />

      {/* Background gradients for light theme with colorful accents */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[60%] bg-indigo-400/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-rose-400/20 rounded-full blur-[120px]"></div>
        <div className="absolute top-[40%] right-[-20%] w-[50%] h-[50%] bg-amber-400/20 rounded-full blur-[100px]"></div>
      </div>

      <div className="max-w-md mx-auto p-5 relative z-10">
        <header className="flex justify-between items-center mb-8 border-b border-slate-200 pb-4 glass-light rounded-2xl px-4 py-3 mt-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center rounded-lg shadow-lg shadow-indigo-500/20">
              <Gem size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 uppercase">
              Pingo
            </span>
          </div>
          <button
            onClick={() => setActivePage("profile")}
            className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors shadow-sm"
          >
            <User size={16} className="text-indigo-600" />
          </button>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {activePage === "game" && (
              <Game
                balance={balance}
                executeBet={executeBet}
                executeWin={executeWin}
                setActivePage={setActivePage}
              />
            )}
            {activePage === "promotion" && (
              <Promotion
                userId={userId}
                fetchBalance={fetchBalance}
                wagerData={wagerData}
                balanceData={balanceData}
              />
            )}
            {activePage === "wallet" && (
              <Wallet
                balance={balance}
                userId={userId}
                fetchBalance={fetchBalance}
                wagerData={wagerData}
              />
            )}
            {activePage === "history" && <History userId={userId} />}
            {activePage === "support" && <Support />}
            {activePage === "profile" && (
              <Profile
                onLogout={handleLogout}
                userId={userId}
                setActivePage={setActivePage}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <BottomNav activePage={activePage} setActivePage={setActivePage} />
    </div>
  );
}
