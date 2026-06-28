import { useState, useEffect } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Gamepad2,
  Trophy,
  Clock,
} from "lucide-react";
import { motion } from "motion/react";
import { getApiUrl } from "../apiConfig";

export function History({ userId }: { userId: string }) {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(
          getApiUrl(`/api/history?userId=${encodeURIComponent(userId)}`),
        );
        const data = await res.json();
        if (data.history) {
          setHistory(data.history);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [userId]);

  const getIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <ArrowDownToLine size={16} className="text-indigo-600" />;
      case "withdraw":
        return <ArrowUpRight size={16} className="text-rose-600" />;
      case "bet":
        return <Gamepad2 size={16} className="text-slate-600" />;
      case "win":
        return <Trophy size={16} className="text-emerald-600" />;
      default:
        return <Clock size={16} className="text-slate-400" />;
    }
  };

  const getColor = (type: string, status: string) => {
    if (status === "pending") return "text-amber-500";
    if (status === "rejected") return "text-rose-500";

    switch (type) {
      case "deposit":
        return "text-indigo-600";
      case "withdraw":
        return "text-rose-600";
      case "bet":
        return "text-slate-600";
      case "win":
        return "text-emerald-600";
      default:
        return "text-slate-600";
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case "deposit":
        return "bg-indigo-50 border-indigo-100";
      case "withdraw":
        return "bg-rose-50 border-rose-100";
      case "bet":
        return "bg-slate-50 border-slate-200";
      case "win":
        return "bg-emerald-50 border-emerald-100";
      default:
        return "bg-slate-50 border-slate-200";
    }
  };

  const formatType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="w-full">
      <div className="glass-light rounded-3xl p-6 relative overflow-hidden min-h-[400px]">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <h2 className="text-lg font-display font-bold text-slate-900 mb-6 relative z-10 flex items-center gap-2">
          <Clock size={20} className="text-indigo-600" /> Transaction History
        </h2>

        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-10 text-slate-500 font-medium relative z-10">
            No transactions yet.
          </div>
        ) : (
          <div className="space-y-3 relative z-10">
            {history.map((tx, idx) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={idx}
                className={`flex items-center justify-between p-4 rounded-2xl border ${getBgColor(tx.type)} shadow-sm`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm ${getColor(tx.type, "approved")}`}
                  >
                    {getIcon(tx.type)}
                  </div>
                  <div>
                    <div className="font-bold text-slate-800 text-sm">
                      {formatType(tx.type)}
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                      {new Date(tx.date).toLocaleDateString()}{" "}
                      {new Date(tx.date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-bold ${getColor(tx.type, tx.status)}`}>
                    {tx.type === "withdraw" || tx.type === "bet" ? "-" : "+"}₹
                    {tx.amount.toFixed(2)}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest mt-1 text-slate-500">
                    {tx.status}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
