import { useState, useEffect } from "react";
import { Wallet, ArrowUp, Bomb, Gem, Zap, Star, Sparkles, Check, Volume2, VolumeX } from "lucide-react";
import { toast } from "./Toast";
import { motion, AnimatePresence } from "motion/react";

function combinations(n: number, k: number): number {
  if (k > n) return 0;
  if (k === 0 || k === n) return 1;
  if (k > n / 2) k = n - k;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

function calculateMultiplier(mines: number, revealed: number) {
  const totalWays = combinations(25, mines);
  const currentWays = combinations(25 - revealed, mines);
  const mult = 0.98 * (totalWays / currentWays);
  return mult.toFixed(2);
}

class SoundEffects {
  private static ctx: AudioContext | null = null;
  public static isMuted: boolean = typeof window !== "undefined" && localStorage.getItem("mines_muted") === "true";

  private static getContext() {
    if (this.isMuted) return null;
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  static toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem("mines_muted", this.isMuted ? "true" : "false");
    return this.isMuted;
  }

  static playStart() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "sine";
      osc.frequency.setValueAtTime(261.63, ctx.currentTime); // C4
      osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.15); // C5

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.error(e);
    }
  }

  static playGem(revealIndex: number) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "triangle";
      // Scale pitch with consecutive gems
      const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50];
      const baseFreq = scale[revealIndex % scale.length];
      const octaveShift = Math.floor(revealIndex / scale.length);
      const freq = baseFreq * Math.pow(2, octaveShift);

      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.2, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.error(e);
    }
  }

  static playBomb() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.4);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.error(e);
    }
  }

  static playCashout() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 major chord
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);

        gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.06 + 0.3);

        osc.start(ctx.currentTime + idx * 0.06);
        osc.stop(ctx.currentTime + idx * 0.06 + 0.3);
      });
    } catch (e) {
      console.error(e);
    }
  }
}

export function Game({ balance, executeBet, executeWin, setActivePage }: any) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [betAmount, setBetAmount] = useState(100);
  const [mineCount, setMineCount] = useState(3);
  const [revealedCount, setRevealedCount] = useState(0);
  const [mineLocations, setMineLocations] = useState<number[]>([]);
  const [revealedCells, setRevealedCells] = useState<Record<number, boolean>>(
    {},
  );
  const [currentMult, setCurrentMult] = useState(1.0);
  const [gameOver, setGameOver] = useState<{
    isWin: boolean;
    amount: number;
    revealedCount: number;
    mineCount: number;
    betAmount: number;
    periodId: string;
  } | null>(null);

  const [countdown, setCountdown] = useState(3);
  const [isMuted, setIsMuted] = useState(SoundEffects.isMuted);

  const toggleMute = () => {
    const muted = SoundEffects.toggleMute();
    setIsMuted(muted);
    toast(muted ? "Sound muted" : "Sound unmuted");
  };

  useEffect(() => {
    if (!gameOver) {
      setCountdown(3);
      return;
    }
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          closeModal();
          return 3;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [gameOver]);

  const adjustBet = (factor: number) => {
    if (isPlaying) return;
    setBetAmount((prev) => Math.max(10, Math.floor(prev * factor)));
  };

  const startGame = () => {
    if (isPlaying) return;
    if (betAmount > balance) {
      toast("Insufficient Balance!");
      return;
    }
    if (betAmount < 10) {
      toast("Minimum bet is ₹10!");
      return;
    }

    SoundEffects.playStart();
    executeBet(betAmount);
    setIsPlaying(true);
    setRevealedCount(0);
    setCurrentMult(1.0);
    setRevealedCells({});
    setGameOver(null);

    const locations: number[] = [];
    while (locations.length < mineCount) {
      let loc = Math.floor(Math.random() * 25);
      if (!locations.includes(loc)) locations.push(loc);
    }
    setMineLocations(locations);
    toast("Game Started! Dig carefully.");
  };

  const revealCell = (index: number) => {
    if (!isPlaying) return;
    if (revealedCells[index]) return;

    if (mineLocations.includes(index)) {
      SoundEffects.playBomb();
      setIsPlaying(false);
      setRevealedCells((prev) => ({ ...prev, [index]: true }));
      handleGameOver(false, 0, revealedCount);
    } else {
      const newRevealedCount = revealedCount + 1;
      const newMult = parseFloat(
        calculateMultiplier(mineCount, newRevealedCount),
      );

      SoundEffects.playGem(revealedCount);
      setRevealedCount(newRevealedCount);
      setCurrentMult(newMult);
      setRevealedCells((prev) => ({ ...prev, [index]: true }));

      if (newRevealedCount === 25 - mineCount) {
        cashout(newMult, newRevealedCount);
      }
    }
  };

  const cashout = (forcedMult?: number, forcedRevealed?: number) => {
    const multToUse = forcedMult || currentMult;
    const finalRevealed = forcedRevealed !== undefined ? forcedRevealed : revealedCount;
    if (!isPlaying || finalRevealed === 0) return;
    SoundEffects.playCashout();
    setIsPlaying(false);
    const winAmount = betAmount * multToUse;
    executeWin(winAmount);
    handleGameOver(true, winAmount, finalRevealed);
  };

  const handleGameOver = (
    isWin: boolean,
    amount: number = 0,
    finalRevealedCount: number = 0,
  ) => {
    const allMines: Record<number, boolean> = {};
    mineLocations.forEach((loc) => (allMines[loc] = true));
    setRevealedCells((prev) => ({ ...prev, ...allMines }));

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomSuffix = Math.floor(100000000 + Math.random() * 900000000);
    const generatedPeriod = `${dateStr}1000${randomSuffix.toString().slice(0, 6)}`;

    setTimeout(() => {
      setGameOver({
        isWin,
        amount,
        revealedCount: finalRevealedCount,
        mineCount,
        betAmount,
        periodId: generatedPeriod,
      });
    }, 800);
  };

  const closeModal = () => {
    setGameOver(null);
    setRevealedCells({});
  };

  return (
    <div className="w-full">
      {/* Balance Widget */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-light rounded-3xl p-6 mb-6 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="flex justify-between items-end mb-1 relative z-10">
          <div>
            <div className="text-[10px] uppercase text-slate-500 tracking-widest font-bold mb-2">
              Available Balance
            </div>
            <div className="text-4xl font-display font-bold flex items-center gap-2 text-slate-900 drop-shadow-sm">
              <span className="text-indigo-600">₹</span> {balance.toFixed(2)}
            </div>
          </div>
          <button
            onClick={() => setActivePage("wallet")}
            className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 py-2.5 px-5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer border border-indigo-200 shadow-sm"
          >
            <Wallet size={16} /> Deposit
          </button>
        </div>
      </motion.div>

      {/* Game Area */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-8 relative"
      >
        <div className="flex justify-between items-center mb-4 px-2">
          <div className="text-[10px] uppercase tracking-widest font-bold text-slate-500 flex items-center gap-2">
            <Zap size={14} className="text-indigo-500" /> Mines Grid
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-2 rounded-lg bg-white/60 border border-slate-200 shadow-sm hover:bg-white text-slate-600 transition-all cursor-pointer"
              title={isMuted ? "Unmute Sound" : "Mute Sound"}
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <div className="flex items-center gap-2 bg-white/60 p-1 rounded-lg border border-slate-200 shadow-sm">
              <select
              value={mineCount}
              onChange={(e) => {
                if (!isPlaying) setMineCount(parseInt(e.target.value));
              }}
              disabled={isPlaying}
              className="bg-transparent text-slate-800 font-bold py-1 px-3 rounded text-xs outline-none appearance-none cursor-pointer text-center disabled:opacity-50"
            >
              <option value="1">1 Mine</option>
              <option value="3">3 Mines</option>
              <option value="5">5 Mines</option>
              <option value="10">10 Mines</option>
              <option value="20">20 Mines</option>
              <option value="24">24 Mines</option>
            </select>
          </div>
        </div>
      </div>

        <div className="grid grid-cols-5 gap-2 perspective-[1000px] bg-slate-200/50 p-2 rounded-2xl border border-slate-200 shadow-inner">
          {Array.from({ length: 25 }).map((_, i) => {
            const isRevealed = revealedCells[i];
            const isMine = mineLocations.includes(i);

            return (
              <motion.div
                key={i}
                whileHover={!isRevealed && isPlaying ? { scale: 1.05 } : {}}
                whileTap={!isRevealed && isPlaying ? { scale: 0.95 } : {}}
                onClick={() => revealCell(i)}
                className={`aspect-square rounded-xl cursor-pointer flex items-center justify-center text-xl transition-all duration-400 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] relative preserve-3d shadow-sm
                  ${!isRevealed ? "bg-white border border-slate-200 hover:border-indigo-400/50 hover:bg-indigo-50/50" : ""}
                  ${isRevealed && !isMine ? "bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-300 text-indigo-600 rotate-y-180 shadow-[0_0_15px_rgba(99,102,241,0.2)]" : ""}
                  ${isRevealed && isMine ? "bg-gradient-to-br from-rose-50 to-rose-100 border border-rose-300 text-rose-500 rotate-y-180 shadow-[0_0_15px_rgba(244,63,94,0.2)]" : ""}
                `}
              >
                {isRevealed && !isMine && (
                  <Gem size={22} className="rotate-y-180 drop-shadow-md" />
                )}
                {isRevealed && isMine && (
                  <Bomb size={22} className="rotate-y-180 drop-shadow-md" />
                )}
              </motion.div>
            );
          })}
        </div>

        <AnimatePresence>
          {isPlaying && revealedCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 py-4 px-5 glass-light border border-indigo-100 rounded-2xl text-center flex items-center justify-between shadow-sm relative overflow-hidden"
            >
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500 relative z-10">
                Current Multiplier
              </span>
              <span className="text-2xl font-display font-bold text-indigo-600 relative z-10">
                {currentMult.toFixed(2)}x
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="glass-light rounded-3xl p-6 border border-slate-200/50"
      >
        <div className="mb-6">
          <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-3">
            Bet Amount
          </label>
          <div className="flex bg-white rounded-xl p-1.5 border border-slate-200 focus-within:border-indigo-400 transition-colors shadow-sm">
            <input
              type="number"
              value={betAmount}
              onChange={(e) => setBetAmount(parseInt(e.target.value) || 0)}
              disabled={isPlaying}
              className="bg-transparent border-none text-slate-900 p-3 w-full text-xl font-display font-bold outline-none pl-4"
              min="10"
            />
            <button
              onClick={() => adjustBet(0.5)}
              disabled={isPlaying}
              className="bg-slate-100 text-slate-700 border border-slate-200/50 text-xs px-5 rounded-lg m-1 font-bold hover:bg-slate-200 disabled:opacity-50 cursor-pointer transition-colors"
            >
              1/2
            </button>
            <button
              onClick={() => adjustBet(2)}
              disabled={isPlaying}
              className="bg-slate-100 text-slate-700 border border-slate-200/50 text-xs px-5 rounded-lg m-1 font-bold hover:bg-slate-200 disabled:opacity-50 cursor-pointer transition-colors"
            >
              x2
            </button>
          </div>
        </div>

        {!isPlaying ? (
          <button
            onClick={startGame}
            className="w-full py-4.5 rounded-xl border-none bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-bold cursor-pointer active:scale-[0.99] transition-transform uppercase tracking-widest shadow-[0_0_20px_rgba(99,102,241,0.3)]"
          >
            Initiate Protocol
          </button>
        ) : (
          <button
            onClick={() => cashout()}
            disabled={revealedCount === 0}
            className={`w-full py-4.5 rounded-xl border-none bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-bold cursor-pointer active:scale-[0.99] transition-transform uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.3)] ${revealedCount === 0 ? "grayscale opacity-50 cursor-not-allowed" : ""}`}
          >
            Cashout{" "}
            {revealedCount > 0
              ? `(₹${(betAmount * currentMult).toFixed(2)})`
              : "(1.00x)"}
          </button>
        )}
      </motion.div>

      {/* Live Ticker */}
      <LiveTicker />

      {/* Game Over Modal */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className={`w-full max-w-[280px] text-center rounded-[28px] relative p-5 shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-visible border backdrop-blur-xl ${
                gameOver.isWin
                  ? "bg-white/90 border-amber-500/20 text-slate-800 shadow-amber-500/5"
                  : "bg-white/90 border-blue-500/20 text-slate-800 shadow-blue-500/5"
              }`}
            >
              {/* Dynamic Confetti/Particles Effect */}
              <ParticlesEffect isWin={gameOver.isWin} />

              {/* Gold/Silver Winged Rocket Badge */}
              <WingedRocket isWin={gameOver.isWin} />

              {/* 3D Curved Ribbon Banner */}
              <div className="relative my-4 flex justify-center z-10 scale-90">
                {/* Ribbon Fold Back (Left) */}
                <div className={`absolute left-[-10px] top-[10px] w-5 h-5 rotate-45 z-0 ${
                  gameOver.isWin ? "bg-amber-700" : "bg-sky-700"
                }`} />
                {/* Ribbon Fold Back (Right) */}
                <div className={`absolute right-[-10px] top-[10px] w-5 h-5 rotate-45 z-0 ${
                  gameOver.isWin ? "bg-amber-700" : "bg-sky-700"
                }`} />
                
                {/* Ribbon Main Body */}
                <div className={`relative z-10 px-6 py-2 rounded-xl font-extrabold text-sm tracking-widest uppercase text-white shadow-md border ${
                  gameOver.isWin 
                    ? "bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 border-amber-300 text-white" 
                    : "bg-gradient-to-r from-slate-400 via-slate-500 to-slate-600 border-slate-300 text-white"
                }`}>
                  <span className="flex items-center gap-1.5 drop-shadow-sm">
                    {gameOver.isWin && <Sparkles size={14} className="text-amber-100 animate-pulse" />}
                    {gameOver.isWin ? "Congratulations" : "Sorry"}
                    {gameOver.isWin && <Sparkles size={14} className="text-amber-100 animate-pulse" />}
                  </span>
                </div>
              </div>

              {/* Badges row / results */}
              <div className="mb-3 relative z-10">
                <div className="flex justify-center gap-1.5 flex-wrap">
                  <span className="bg-emerald-500 text-white border border-emerald-400/20 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase shadow-sm flex items-center gap-1">
                    <Gem size={8} /> Gems: {gameOver.revealedCount}
                  </span>
                  <span className="bg-rose-500 text-white border border-rose-400/20 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase shadow-sm flex items-center gap-1">
                    <Bomb size={8} /> Mines: {gameOver.mineCount}
                  </span>
                  {gameOver.isWin ? (
                    <span className="bg-amber-500 text-white border border-amber-400/20 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase shadow-sm flex items-center gap-1">
                      <Star size={8} /> {(gameOver.amount / gameOver.betAmount).toFixed(2)}x
                    </span>
                  ) : (
                    <span className="bg-slate-500 text-white border border-slate-400/20 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase shadow-sm">
                      Lose
                    </span>
                  )}
                </div>
              </div>

              {/* Semi-transparent Glass Info Card */}
              <div className="relative mx-1 my-4 bg-slate-100/70 text-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200/50 z-10 backdrop-blur-sm">
                {/* Side transparent cutouts for coupon-ticket styling */}
                <div className="absolute top-1/2 -left-2.5 w-5 h-5 rounded-full bg-[#11131a] transform -translate-y-1/2 shadow-inner z-20" />
                <div className="absolute top-1/2 -right-2.5 w-5 h-5 rounded-full bg-[#11131a] transform -translate-y-1/2 shadow-inner z-20" />

                <div className="py-1">
                  {gameOver.isWin ? (
                    <>
                      <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-0.5">
                        Bonus Won
                      </div>
                      <div className="text-3xl font-black text-amber-600 tracking-tight mb-1.5 font-display">
                        ₹{gameOver.amount.toFixed(2)}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-0.5">
                        Result
                      </div>
                      <div className="text-3xl font-black text-slate-600 tracking-tight mb-1.5 font-display">
                        Lose
                      </div>
                    </>
                  )}
                  
                  <div className="border-t border-dashed border-slate-300/60 my-3" />

                  <div className="text-[10px] text-slate-600 space-y-1.5 font-semibold uppercase tracking-wider">
                    <div className="flex justify-between items-center bg-white/70 px-2.5 py-1.5 rounded-lg border border-slate-200/40">
                      <span className="text-[9px] text-slate-400 font-bold">Bet Amount</span>
                      <span className="text-slate-800 font-extrabold font-mono">₹{gameOver.betAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/70 px-2.5 py-1.5 rounded-lg border border-slate-200/40">
                      <span className="text-[9px] text-slate-400 font-bold">Total Multiplier</span>
                      <span className={`font-extrabold font-mono ${gameOver.isWin ? "text-emerald-600 animate-pulse" : "text-slate-600"}`}>
                        {(gameOver.amount / gameOver.betAmount).toFixed(2)}x
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Countdown badge */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-600 font-semibold py-1 px-3 rounded-full bg-slate-100/80 border border-slate-200/50 w-fit mx-auto shadow-sm relative z-10 mb-1">
                <div className="w-4.5 h-4.5 rounded-full bg-slate-200/80 flex items-center justify-center text-[10px] font-bold">
                  <Check size={10} className="text-slate-700" />
                </div>
                <span>{countdown}s auto close</span>
              </div>

              {/* Floating Close Button at bottom center */}
              <button
                onClick={closeModal}
                className="absolute -bottom-14 left-1/2 transform -translate-x-1/2 w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-lg hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                title="Close"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LiveTicker() {
  const [ticks, setTicks] = useState<
    { user: string; amount: string; id: number }[]
  >([]);
  const users = [
    "0xProtocol",
    "Satoshi_X",
    "Whale_Alert",
    "Node_42",
    "Hash_Miner",
    "Block_01",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      const user = users[Math.floor(Math.random() * users.length)];
      const amt = (Math.random() * 500 + 50).toFixed(2);

      setTicks((prev) => {
        const newTicks = [{ user, amount: amt, id: Date.now() }, ...prev];
        return newTicks.slice(0, 3);
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-light p-5 rounded-3xl mt-6 text-xs relative overflow-hidden">
      <div className="text-slate-500 text-[10px] mb-5 uppercase tracking-widest font-bold relative z-10 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>{" "}
        Network Events
      </div>
      <div className="space-y-4 overflow-hidden h-[90px] relative z-10">
        <AnimatePresence>
          {ticks.map((tick) => (
            <motion.div
              key={tick.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex justify-between items-center"
            >
              <span className="text-slate-700 font-medium">{tick.user}</span>
              <span className="text-indigo-600 font-bold bg-indigo-50 px-2.5 py-1 rounded border border-indigo-100 shadow-sm text-[10px]">
                +₹{tick.amount}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        {ticks.length === 0 && (
          <div className="text-slate-400 italic font-medium">
            Listening for network events...
          </div>
        )}
      </div>
    </div>
  );
}

function WingedRocket({ isWin }: { isWin: boolean }) {
  return (
    <div className="relative w-20 h-20 mx-auto -mt-10 flex items-center justify-center">
      {/* Outer winged ornament */}
      <svg className="absolute w-36 h-18 overflow-visible" viewBox="0 0 200 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Left Wing with layered premium look */}
        <path
          d="M75 50 C40 35, 25 45, 5 30 C12 55, 35 65, 75 52 C50 67, 35 77, 20 72 C40 85, 60 80, 75 52"
          fill={isWin ? "url(#win-wing)" : "url(#lose-wing)"}
          className="drop-shadow-md"
        />
        {/* Right Wing with layered premium look */}
        <path
          d="M125 50 C160 35, 175 45, 195 30 C188 55, 165 65, 125 52 C150 67, 165 77, 180 72 C160 85, 140 80, 125 52"
          fill={isWin ? "url(#win-wing)" : "url(#lose-wing)"}
          className="drop-shadow-md"
        />
        <defs>
          <linearGradient id="win-wing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE082" />
            <stop offset="50%" stopColor="#FFB300" />
            <stop offset="100%" stopColor="#E65100" />
          </linearGradient>
          <linearGradient id="lose-wing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="50%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* Outer circle of badge */}
      <div className={`relative z-10 w-14 h-14 rounded-full flex items-center justify-center shadow-md border-2 ${isWin ? 'bg-gradient-to-br from-amber-300 via-orange-400 to-amber-600 border-amber-200 shadow-amber-500/20' : 'bg-gradient-to-br from-slate-200 via-sky-300 to-indigo-400 border-slate-100 shadow-slate-400/20'}`}>
        {/* Inner circle */}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-inner ${isWin ? 'text-orange-500' : 'text-slate-500'}`}>
          {/* Rocket icon */}
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.5 16.5c-1.5 1.26-2 3.12-2 4.5 1.38 0 3.24-.5 4.5-2" />
            <path d="M12 15l-3-3m0 0l-3 3M9 12l3 3" />
            <path d="M15 9l-3-3m0 0L9 9m3-3l3 3" />
            <path d="M19.5 4.5c-2.78-2.78-7.31-2.42-10 1l6.5 6.5c3.42-2.69 3.78-7.22 1-10z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function ParticlesEffect({ isWin }: { isWin: boolean }) {
  const colors = isWin
    ? ["#FFE082", "#FF8A65", "#FFD54F", "#81C784", "#F06292", "#4DD0E1"]
    : ["#93C5FD", "#60A5FA", "#3B82F6", "#2563EB", "#1E3A8A", "#818CF8"];

  // Static lightweight configuration for 8 particles to run 10x faster with zero lag
  const particles = [
    { id: 1, x: 15, y: -10, size: 6, color: colors[0], delay: 0, duration: 1.8 },
    { id: 2, x: 35, y: -15, size: 8, color: colors[1], delay: 0.3, duration: 2.2 },
    { id: 3, x: 55, y: -8, size: 5, color: colors[2], delay: 0.1, duration: 1.6 },
    { id: 4, x: 75, y: -20, size: 7, color: colors[3], delay: 0.5, duration: 2.4 },
    { id: 5, x: 25, y: -12, size: 5, color: colors[4], delay: 0.2, duration: 1.9 },
    { id: 6, x: 45, y: -18, size: 9, color: colors[5], delay: 0.6, duration: 2.5 },
    { id: 7, x: 65, y: -14, size: 6, color: colors[0], delay: 0.4, duration: 2.0 },
    { id: 8, x: 85, y: -9, size: 5, color: colors[1], delay: 0.15, duration: 1.7 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[28px] z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full opacity-60"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
          animate={{
            y: ["0%", "120%"],
            x: [`${p.x}%`, `${p.x + (p.id % 2 === 0 ? 5 : -5)}%`],
            rotate: [0, 360],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}
