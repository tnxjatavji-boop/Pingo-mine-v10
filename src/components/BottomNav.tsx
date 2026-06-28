import {
  Gamepad2,
  Wallet,
  ShieldUser,
  Users,
  History as HistoryIcon,
} from "lucide-react";
import { motion } from "motion/react";

export function BottomNav({ activePage, setActivePage }: any) {
  return (
    <nav className="fixed bottom-0 left-0 w-full z-40 pb-safe p-4">
      <div className="max-w-md mx-auto glass-light shadow-lg shadow-indigo-500/5 rounded-2xl flex justify-around py-3 border border-white relative overflow-hidden">
        {/* Subtle highlight line */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent"></div>

        <button
          onClick={() => setActivePage("game")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-colors relative w-14 h-12 ${activePage === "game" ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          {activePage === "game" && (
            <motion.div
              layoutId="nav-pill"
              className="absolute inset-0 bg-indigo-50 rounded-xl"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <Gamepad2 size={22} strokeWidth={2} className="relative z-10" />
          <span className="text-[10px] font-medium tracking-wide uppercase relative z-10">
            Game
          </span>
        </button>

        <button
          onClick={() => setActivePage("promotion")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-colors relative w-14 h-12 ${activePage === "promotion" ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          {activePage === "promotion" && (
            <motion.div
              layoutId="nav-pill"
              className="absolute inset-0 bg-indigo-50 rounded-xl"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <Users size={22} strokeWidth={2} className="relative z-10" />
          <span className="text-[10px] font-medium tracking-wide uppercase relative z-10">
            Promo
          </span>
        </button>

        <button
          onClick={() => setActivePage("wallet")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-colors relative w-14 h-12 ${activePage === "wallet" ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          {activePage === "wallet" && (
            <motion.div
              layoutId="nav-pill"
              className="absolute inset-0 bg-indigo-50 rounded-xl"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <Wallet size={22} strokeWidth={2} className="relative z-10" />
          <span className="text-[10px] font-medium tracking-wide uppercase relative z-10">
            Wallet
          </span>
        </button>

        <button
          onClick={() => setActivePage("history")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-colors relative w-14 h-12 ${activePage === "history" ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          {activePage === "history" && (
            <motion.div
              layoutId="nav-pill"
              className="absolute inset-0 bg-indigo-50 rounded-xl"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <HistoryIcon size={22} strokeWidth={2} className="relative z-10" />
          <span className="text-[10px] font-medium tracking-wide uppercase relative z-10">
            History
          </span>
        </button>

        <button
          onClick={() => setActivePage("profile")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-colors relative w-14 h-12 ${activePage === "profile" ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          {activePage === "profile" && (
            <motion.div
              layoutId="nav-pill"
              className="absolute inset-0 bg-indigo-50 rounded-xl"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <ShieldUser size={22} strokeWidth={2} className="relative z-10" />
          <span className="text-[10px] font-medium tracking-wide uppercase relative z-10">
            Profile
          </span>
        </button>
      </div>
    </nav>
  );
}
