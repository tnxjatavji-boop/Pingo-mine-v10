import { LogOut, ShieldCheck, Activity, HeadphonesIcon, Settings, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { InstallApp } from "./InstallApp";
import { toast } from "./Toast";

export function Profile({
  onLogout,
  userId,
  setActivePage,
}: {
  onLogout: () => void;
  userId: string;
  setActivePage: (page: string) => void;
}) {
  const [showServerSettings, setShowServerSettings] = useState(false);
  const [serverUrl, setServerUrl] = useState(() => localStorage.getItem("backend_api_url") || "");

  const handleSaveServer = () => {
    if (serverUrl.trim()) {
      let formattedUrl = serverUrl.trim();
      if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
        formattedUrl = "https://" + formattedUrl;
      }
      localStorage.setItem("backend_api_url", formattedUrl);
      setServerUrl(formattedUrl);
      toast("Custom backend URL applied!");
    } else {
      localStorage.removeItem("backend_api_url");
      setServerUrl("");
      toast("Reset to default app server!");
    }
  };

  return (
    <div className="w-full">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
        className="glass-light rounded-3xl p-8 flex flex-col gap-6 mb-6 relative overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-display font-bold shadow-[0_0_30px_rgba(99,102,241,0.3)] text-white border border-indigo-200">
            {userId.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-2xl font-display font-bold text-slate-900 tracking-wide">
              {userId.split("@")[0]}
            </div>
            <div className="text-[10px] text-indigo-600 mt-1 uppercase tracking-widest font-bold">
              Active Member
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 py-2.5 px-4 rounded-xl border border-emerald-200 text-xs font-bold uppercase tracking-widest self-start relative z-10">
          <ShieldCheck size={16} /> Verified Account
        </div>
      </motion.div>

      {/* Direct App Installation/Download Promotion */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
        className="mb-6"
      >
        <InstallApp inline={true} />
      </motion.div>

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
        className="glass-light rounded-3xl overflow-hidden mb-6"
      >
        <div className="p-6 border-b border-slate-200 flex justify-between items-center text-sm group hover:bg-slate-50 transition-colors cursor-default">
          <span className="text-slate-500 font-medium flex items-center gap-2">
            <Activity size={16} className="text-indigo-500" /> Games Played
          </span>
          <span className="font-bold text-slate-900 font-display text-lg">
            142
          </span>
        </div>
        <button
          onClick={() => setActivePage("support")}
          className="w-full p-6 border-b border-slate-200 flex items-center justify-center gap-3 text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer group"
        >
          <HeadphonesIcon
            size={18}
            className="group-hover:scale-110 transition-transform"
          />
          <span className="text-xs font-bold uppercase tracking-widest">
            Customer Support & FAQs
          </span>
        </button>
        <button
          onClick={() => setShowServerSettings(!showServerSettings)}
          className="w-full p-6 border-b border-slate-200 flex items-center justify-center gap-3 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer group"
        >
          <Settings
            size={18}
            className={`group-hover:rotate-45 transition-transform duration-300 ${showServerSettings ? "rotate-45 text-indigo-600" : ""}`}
          />
          <span className="text-xs font-bold uppercase tracking-widest">
            Connection Settings
          </span>
        </button>
        <button
          onClick={onLogout}
          className="w-full p-6 flex items-center justify-center gap-3 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer group"
        >
          <LogOut
            size={18}
            className="group-hover:scale-110 transition-transform"
          />{" "}
          <span className="text-xs font-bold uppercase tracking-widest">
            Logout
          </span>
        </button>
      </motion.div>

      <AnimatePresence>
        {showServerSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="glass-light rounded-3xl p-6 overflow-hidden border border-slate-200"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <Globe size={14} className="text-indigo-500" /> Live Backend Server
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed mb-4">
              If running this app statically from Netlify or custom domains, enter your hosted Express API URL below (e.g. <code>https://your-backend.run.app</code>). Leave empty to use the default applet server.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://ais-pre-3xyvj7flkzhpm4jtclhmm6-28634364797.asia-southeast1.run.app"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
                className="flex-1 bg-white border border-slate-200 text-slate-800 px-3 py-2.5 rounded-xl outline-none focus:border-indigo-500 transition-all text-xs"
              />
              <button
                onClick={handleSaveServer}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Apply
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
