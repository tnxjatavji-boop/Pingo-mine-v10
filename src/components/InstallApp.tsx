import { useState, useEffect } from "react";
import { Download, Smartphone, Chrome, Info, X, Share2, PlusSquare } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "./Toast";

export function InstallApp({ inline = false }: { inline?: boolean }) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [deviceOS, setDeviceOS] = useState<"ios" | "android" | "other">("other");

  useEffect(() => {
    // Detect if app is already running as standalone (installed)
    const isStandaloneMode = 
      window.matchMedia("(display-mode: standalone)").matches || 
      (window.navigator as any).standalone === true;
    
    setIsStandalone(isStandaloneMode);

    // Detect device operating system
    const userAgent = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setDeviceOS("ios");
    } else if (/android/.test(userAgent)) {
      setDeviceOS("android");
    }

    // Capture standard PWA install prompt event
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const triggerNativeInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        toast("Thank you for installing Mines Game!");
        setIsInstallable(false);
        setDeferredPrompt(null);
      } else {
        toast("Installation cancelled");
      }
    } else {
      // No native prompt available, open instructions modal
      setShowInstructions(true);
    }
  };

  // If already running inside standalone app mode, hide download promotion
  if (isStandalone) {
    return null;
  }

  if (inline) {
    return (
      <div className="w-full">
        <button
          onClick={triggerNativeInstall}
          className="w-full p-6 bg-gradient-to-r from-emerald-500 to-indigo-600 rounded-3xl text-white shadow-xl flex items-center justify-between group hover:brightness-105 transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
          <div className="flex items-center gap-4 text-left relative z-10">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
              <Download size={22} />
            </div>
            <div>
              <h4 className="font-display font-black text-sm uppercase tracking-wide">
                Direct App Download
              </h4>
              <p className="text-[10px] text-white/80 mt-1 font-medium max-w-[200px]">
                Install on your phone home screen for offline gameplay and faster loading.
              </p>
            </div>
          </div>
          <div className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center border border-white/20 hover:bg-white/20 transition-all">
            <Smartphone size={16} />
          </div>
        </button>

        <AnimatePresence>
          {showInstructions && (
            <InstructionsModal 
              deviceOS={deviceOS} 
              onClose={() => setShowInstructions(false)} 
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={triggerNativeInstall}
        className="w-full p-4.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-2 border border-slate-200"
      >
        <Download size={15} /> Download Phone Application
      </button>

      <AnimatePresence>
        {showInstructions && (
          <InstructionsModal 
            deviceOS={deviceOS} 
            onClose={() => setShowInstructions(false)} 
          />
        )}
      </AnimatePresence>
    </>
  );
}

function InstructionsModal({ 
  deviceOS, 
  onClose 
}: { 
  deviceOS: "ios" | "android" | "other"; 
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center p-0 sm:p-5">
      <motion.div
        initial={{ y: "100%", opacity: 0.5 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0.5 }}
        transition={{ type: "spring", damping: 25, stiffness: 220 }}
        className="w-full max-w-md bg-white rounded-t-[32px] sm:rounded-[32px] border border-slate-200/50 p-6 shadow-2xl overflow-hidden relative"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Smartphone className="text-indigo-600" size={20} />
            <h3 className="font-display font-black text-lg text-slate-900 uppercase tracking-tight">
              Direct App Download
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-5 text-slate-600 text-sm">
          <p className="text-slate-500 text-xs leading-relaxed font-medium">
            This PWA (Progressive Web Application) can be installed directly on your mobile device without going through the Play Store or App Store.
          </p>

          {deviceOS === "ios" ? (
            <div className="space-y-4">
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 shrink-0 font-bold text-sm">
                  1
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    Open Safari Browser
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Make sure you are viewing this page inside Apple Safari browser.
                  </p>
                </div>
              </div>

              <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 shrink-0">
                  <Share2 size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    Tap the Share Button
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tap the iOS Share icon (square button with an arrow pointing up).
                  </p>
                </div>
              </div>

              <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 shrink-0">
                  <PlusSquare size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    Add to Home Screen
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Scroll down and tap <span className="font-bold text-indigo-600">"Add to Home Screen"</span>.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 shrink-0">
                  <Chrome size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    Open in Chrome Browser
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Launch Google Chrome or Android Browser and load this site.
                  </p>
                </div>
              </div>

              <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 shrink-0 font-bold text-sm">
                  2
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    Tap Chrome Menu
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tap the three vertical dots menu icon in the top-right corner of Chrome.
                  </p>
                </div>
              </div>

              <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 shrink-0">
                  <Download size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    Tap "Install App"
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select <span className="font-bold text-indigo-600">"Install app"</span> or <span className="font-bold text-indigo-600">"Add to Home Screen"</span> from the list.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 text-amber-600 bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs leading-relaxed font-semibold">
            <Info size={16} className="shrink-0 mt-0.5" />
            <div>
              Once installed, a native-looking shortcut icon will appear on your phone's app launcher. Open it to play with immersive full-screen display and faster response.
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 py-4 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg shadow-slate-900/10"
        >
          Got It, Close
        </button>
      </motion.div>
    </div>
  );
}
