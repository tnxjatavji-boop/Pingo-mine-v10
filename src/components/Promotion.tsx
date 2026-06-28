import { useState, useEffect } from "react";
import { Copy, Users, Gift, TrendingUp, Sparkles, History } from "lucide-react";
import { toast } from "./Toast";
import { getApiUrl } from "../apiConfig";

export function Promotion({
  userId,
  fetchBalance,
  wagerData,
  balanceData,
}: any) {
  const referralCode = balanceData?.referralCode || "";
  const referralCount = balanceData?.referralCount || 0;
  const referralBonus = balanceData?.referralBonus || 0;

  const [promoHistory, setPromoHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchHistory = async () => {
      try {
        const res = await fetch(getApiUrl(`/api/promotion/history?userId=${encodeURIComponent(userId)}`));
        const data = await res.json();
        if (active && data.history) {
          setPromoHistory(data.history);
        }
      } catch (e) {
        console.error("Error fetching promo history:", e);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchHistory();
    return () => {
      active = false;
    };
  }, [userId]);

  const copyCode = () => {
    navigator.clipboard.writeText(referralCode);
    toast("Referral code copied!");
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="w-full">
      <div className="glass-light rounded-3xl p-6 text-center mb-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-50"></div>
        <div className="text-[10px] text-slate-500 mb-2 tracking-widest font-bold uppercase">
          Your Referral Code
        </div>
        <div className="flex items-center justify-center gap-4 mb-4">
          <span className="text-4xl font-display font-bold text-slate-900 tracking-wider">
            {referralCode || "------"}
          </span>
          <button
            onClick={copyCode}
            className="w-10 h-10 rounded-xl bg-white/50 border border-slate-200 flex items-center justify-center text-indigo-600 hover:bg-white transition-colors cursor-pointer active:scale-95 shadow-sm"
          >
            <Copy size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="glass-light rounded-3xl p-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-3 shadow-sm border border-indigo-100">
            <Users size={20} className="text-indigo-600" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900">
            {referralCount}
          </div>
          <div className="text-[10px] uppercase tracking-widest font-semibold text-slate-500 mt-1">
            Invites
          </div>
        </div>
        <div className="glass-light rounded-3xl p-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-3 shadow-sm border border-emerald-100">
            <Gift size={20} className="text-emerald-600" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900">
            ₹{referralBonus.toFixed(2)}
          </div>
          <div className="text-[10px] uppercase tracking-widest font-semibold text-slate-500 mt-1">
            Total Bonus
          </div>
        </div>
      </div>

      <div className="glass-light rounded-3xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-4">
          <TrendingUp className="text-indigo-500" size={20} />
          <h3 className="font-display font-bold text-slate-900">
            Commission Structure
          </h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div>
              <div className="font-bold text-indigo-600 text-sm">
                Level 1 (Direct)
              </div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                Reg + Dep + Bet Turnover
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-slate-900">₹20 + 5% + 1%</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                Bonus
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div>
              <div className="font-bold text-indigo-600 text-sm">
                Level 2 (Indirect)
              </div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                Deposit + Bet Turnover
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-slate-900">2% + 0.5%</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                Bonus
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div>
              <div className="font-bold text-indigo-600 text-sm">
                Level 3 (Indirect)
              </div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                Deposit + Bet Turnover
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-slate-900">1% + 0.2%</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                Bonus
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-700 font-medium text-center">
          Invite friends using your code to earn commission on their deposits
          and bets. Level 1 friends also give you an instant ₹20 registration
          bonus!
        </div>
      </div>

      {/* Bonus History Section */}
      <div className="glass-light rounded-3xl p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-4">
          <History className="text-indigo-500" size={20} />
          <h3 className="font-display font-bold text-slate-900">
            Bonus History
          </h3>
        </div>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-sm font-medium flex justify-center items-center gap-2">
            <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
            Loading history...
          </div>
        ) : promoHistory.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3 border border-slate-100 text-slate-400">
              <Gift size={20} />
            </div>
            <p className="text-slate-500 text-sm font-semibold">No bonus received yet</p>
            <p className="text-slate-400 text-xs mt-1">Share your referral code to start earning commissions!</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {promoHistory.map((item, index) => {
              let iconColor = "text-indigo-600 bg-indigo-50 border-indigo-100";
              let badgeText = "Commission";

              if (item.type === "promo_reg") {
                iconColor = "text-purple-600 bg-purple-50 border-purple-100";
                badgeText = "Sign Up";
              } else if (item.type === "promo_dep") {
                iconColor = "text-emerald-600 bg-emerald-50 border-emerald-100";
                badgeText = "Deposit";
              } else if (item.type === "promo_bet") {
                iconColor = "text-amber-600 bg-amber-50 border-amber-100";
                badgeText = "Wager";
              }

              return (
                <div key={item.id || index} className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconColor}`}>
                      {item.type === "promo_reg" ? <Users size={18} /> : item.type === "promo_dep" ? <Gift size={18} /> : <TrendingUp size={18} />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-800 leading-normal">
                        {item.description || "Referral Reward"}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200">
                          {badgeText}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {formatDate(item.date)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-black text-sm text-emerald-600">
                      +₹{Number(item.amount).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
