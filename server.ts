import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
app.use(express.json());

const BOT_TOKEN = "8698807421:AAGZpoqiDx7ALa_e0EsbPj3r_mvw8Htcl58";
const SUPPORT_BOT_TOKEN = "8689663834:AAHlhwYNpKKB3xzdCsgRZWIif-IRT1c48GQ";
const CHAT_ID = "8546421644";
const APP_URL = process.env.APP_URL || "";

// Simple JSON DB
const DB_FILE = path.join(process.cwd(), "db.json");

interface User {
  email: string;
  password?: string;
  name?: string;
  balance: number;
  wagerTarget: number;
  wagerCurrent: number;
  referralCode: string;
  referredBy?: string;
  referralCount: number;
  referralBonus: number;
  hasDeposited?: boolean;
  consecutiveWins?: number;
  consecutiveWinDetections?: number;
  depositLimitDetections?: number;
  isBlocked?: boolean;
  gameActive?: boolean;
  lastActionTime?: number;
  rapidActionCount?: number;
}

interface DBType {
  users: Record<string, User>;
  transactions: Record<
    string,
    {
      type: "deposit" | "withdraw" | "bet" | "win" | "promo_reg" | "promo_dep" | "promo_bet";
      amount: number;
      userId: string;
      status: "pending" | "approved" | "rejected";
      utr?: string;
      upi?: string;
      date: string;
      description?: string;
    }
  >;
}

function getDb(): DBType {
  if (!fs.existsSync(DB_FILE)) {
    return { users: {}, transactions: {} };
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function saveDb(db: DBType) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function getUserTotalDeposit(db: DBType, userId: string): number {
  let total = 0;
  if (!db.transactions) return 0;
  for (const tx of Object.values(db.transactions)) {
    if (tx.userId === userId && tx.type === "deposit" && tx.status === "approved") {
      total += tx.amount;
    }
  }
  return total;
}

// Telegram Helpers
async function sendTelegramMessage(text: string, inlineKeyboard?: any) {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const body: any = {
    chat_id: CHAT_ID,
    text: text,
    parse_mode: "HTML",
  };
  if (inlineKeyboard) {
    body.reply_markup = { inline_keyboard: inlineKeyboard };
  }
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch((e) => console.error("Telegram send error", e));
}

async function answerCallbackQuery(callbackQueryId: string, text: string) {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/answerCallbackQuery`;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: callbackQueryId, text }),
  }).catch((e) => console.error("Telegram answer cb error", e));
}

// API Routes
app.post("/api/register", (req, res) => {
  const { email, password, name, referralCode } = req.body;
  const db = getDb();
  if (db.users[email]) {
    return res
      .status(400)
      .json({ success: false, message: "Account already exists" });
  }

  // Generate a unique 6-character referral code
  let newReferralCode = Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase();
  while (
    Object.values(db.users).some((u) => u.referralCode === newReferralCode)
  ) {
    newReferralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  // Process referredBy
  let referredBy = "";
  if (referralCode) {
    const referrer = Object.values(db.users).find(
      (u) => u.referralCode === referralCode.toUpperCase(),
    );
    if (referrer) {
      referredBy = referrer.email;
      // Registration bonus for referrer
      referrer.balance += 20;
      referrer.referralBonus = (referrer.referralBonus || 0) + 20;
      referrer.referralCount = (referrer.referralCount || 0) + 1;

      // Log promotion transaction
      const promoTxId = "promo_reg_" + Date.now() + Math.random().toString(36).substr(2, 5);
      db.transactions[promoTxId] = {
        type: "promo_reg",
        amount: 20,
        userId: referrer.email,
        status: "approved",
        date: new Date().toISOString(),
        description: `Invite registration bonus from ${name || email}`
      };
    }
  }

  db.users[email] = {
    email,
    password,
    name,
    balance: 97, // Signup bonus
    wagerTarget: 97 * 2, // 2x turnover required for bonus
    wagerCurrent: 0,
    referralCode: newReferralCode,
    referredBy,
    referralCount: 0,
    referralBonus: 0,
    hasDeposited: false,
  };
  saveDb(db);
  res.json({ success: true, userId: email });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const db = getDb();
  const user = db.users[email];
  if (!user || user.password !== password) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid credentials" });
  }
  res.json({ success: true, userId: email });
});

app.get("/api/balance", (req, res) => {
  const userId = req.query.userId as string;
  const db = getDb();
  if (!userId || !db.users[userId])
    return res.status(404).json({ error: "User not found" });
  const user = db.users[userId];
  res.json({
    balance: user.balance,
    wagerTarget: user.wagerTarget || 0,
    wagerCurrent: user.wagerCurrent || 0,
    referralCode: user.referralCode || "",
    referralCount: user.referralCount || 0,
    referralBonus: user.referralBonus || 0,
    isBlocked: !!user.isBlocked,
  });
});

app.get("/api/history", (req, res) => {
  const userId = req.query.userId as string;
  const db = getDb();
  if (!userId || !db.users[userId])
    return res.status(404).json({ error: "User not found" });

  const userTxs = Object.values(db.transactions)
    .filter((tx) => tx.userId === userId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 50); // Get last 50 transactions

  res.json({ history: userTxs });
});

app.get("/api/promotion/history", (req, res) => {
  const userId = req.query.userId as string;
  const db = getDb();
  if (!userId || !db.users[userId])
    return res.status(404).json({ error: "User not found" });

  const promoTypes = ["promo_reg", "promo_dep", "promo_bet"];
  const userTxs = Object.values(db.transactions)
    .filter((tx) => tx.userId === userId && promoTypes.includes(tx.type))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  res.json({ history: userTxs });
});

app.get("/api/support", async (req, res) => {
  try {
    const url = `https://api.telegram.org/bot${SUPPORT_BOT_TOKEN}/getMe`;
    const r = await fetch(url);
    const data = await r.json();
    if (data.ok && data.result) {
      res.json({ url: `https://t.me/${data.result.username}` });
    } else {
      res.status(500).json({ error: "Failed to get bot info" });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/update_balance", (req, res) => {
  const { userId, betAmount, winAmount } = req.body;
  const db = getDb();
  if (!db.users[userId])
    return res.status(404).json({ error: "User not found" });

  const user = db.users[userId];

  // 1. Account Block Check
  if (user.isBlocked) {
    return res.status(403).json({ error: "Your account has been blocked due to suspicious activity. Please contact support." });
  }

  // 2. Prevent Negative Values Hack
  if (betAmount < 0 || winAmount < 0) {
    user.isBlocked = true;
    saveDb(db);
    sendTelegramMessage(`🚫 <b>USER BLOCKED (NEGATIVE INPUT TAMPERING)</b>\n\nUser: <code>${userId}</code>\nBet: ₹${betAmount}\nWin: ₹${winAmount}\n\n<b>Reason:</b> Attempted memory injection/request tampering.`);
    return res.status(403).json({ error: "Suspicious activity detected. Account blocked." });
  }

  // 3. Rapid Action/Bot Click Protection
  const now = Date.now();
  if (user.lastActionTime && now - user.lastActionTime < 150) {
    user.rapidActionCount = (user.rapidActionCount || 0) + 1;
    if (user.rapidActionCount >= 5) {
      user.isBlocked = true;
      saveDb(db);
      sendTelegramMessage(`🚫 <b>USER BLOCKED (RAPID API FLOODING / BOT)</b>\n\nUser: <code>${userId}</code>\nInterval: ${now - user.lastActionTime}ms\n\n<b>Reason:</b> Flooded actions extremely fast (bot/script detected).`);
      return res.status(403).json({ error: "Action too fast. Suspicious bot behavior detected." });
    }
  } else {
    user.rapidActionCount = 0;
  }
  user.lastActionTime = now;

  // Process Bet
  if (betAmount > 0) {
    if (user.balance < betAmount) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    // Since they are placing a new bet:
    // If they were previously in an active game and never called cashout/win, they lost!
    if (user.gameActive) {
      user.consecutiveWins = 0; // Reset consecutive wins streak on loss
    }
    user.gameActive = true; // Mark game as active now

    user.balance -= betAmount;
    user.wagerCurrent = (user.wagerCurrent || 0) + betAmount;

    // Log bet transaction
    const txId = "bet_" + Date.now() + Math.random().toString(36).substr(2, 5);
    db.transactions[txId] = {
      type: "bet",
      amount: betAmount,
      userId,
      status: "approved",
      date: new Date().toISOString(),
    };

    // Referral turnover commission
    let currentReferrerId = user.referredBy;
    const betCommission = [0.01, 0.005, 0.002]; // L1: 1%, L2: 0.5%, L3: 0.2% of bet
    for (let level = 0; level < betCommission.length; level++) {
      if (!currentReferrerId) break;
      const referrer = db.users[currentReferrerId];
      if (!referrer) break;

      const comm = betAmount * betCommission[level];
      if (comm > 0) {
        referrer.balance += comm;
        referrer.referralBonus = (referrer.referralBonus || 0) + comm;

        // Log promotional bet commission transaction
        const promoTxId = "promo_bet_" + Date.now() + Math.random().toString(36).substr(2, 5);
        db.transactions[promoTxId] = {
          type: "promo_bet",
          amount: Number(comm.toFixed(4)),
          userId: currentReferrerId,
          status: "approved",
          date: new Date().toISOString(),
          description: `Level ${level + 1} commission from ${user.name || user.email}'s bet (₹${betAmount})`
        };
      }

      currentReferrerId = referrer.referredBy;
    }
  }

  // Process Win/Cashout
  if (winAmount > 0) {
    // Impossible win multiplier protection
    if (betAmount > 0 && winAmount > betAmount * 100) {
      user.isBlocked = true;
      saveDb(db);
      sendTelegramMessage(`🚫 <b>USER BLOCKED (IMPOSSIBLE WIN MULTIPLIER)</b>\n\nUser: <code>${userId}</code>\nBet: ₹${betAmount}\nWin: ₹${winAmount} (${(winAmount/betAmount).toFixed(2)}x)\n\n<b>Reason:</b> Attempted server value bypass/multiplier hack.`);
      return res.status(403).json({ error: "Abnormal win ratio detected. Account blocked." });
    }

    user.balance += winAmount;
    user.gameActive = false; // Successfully cashed out

    // Update consecutive win streak
    user.consecutiveWins = (user.consecutiveWins || 0) + 1;

    // Log win transaction
    const txId = "win_" + Date.now() + Math.random().toString(36).substr(2, 5);
    db.transactions[txId] = {
      type: "win",
      amount: winAmount,
      userId,
      status: "approved",
      date: new Date().toISOString(),
    };

    // SYSTEM MONITORING & SECURITY RULES

    // RULE 1: 6 Consecutive Wins
    if (user.consecutiveWins >= 6) {
      user.consecutiveWinDetections = (user.consecutiveWinDetections || 0) + 1;
      
      if (user.consecutiveWinDetections === 1) {
        // First offense: 10x turnover of current balance
        const turnoverPenalty = 10 * user.balance;
        user.wagerTarget = (user.wagerCurrent || 0) + turnoverPenalty;
        sendTelegramMessage(`🚨 <b>FAIR-PLAY ALERT: 6 CONSECUTIVE WINS DETECTED</b>\n\nUser: <code>${userId}</code>\nBalance: ₹${user.balance.toFixed(2)}\nConsecutive Wins: ${user.consecutiveWins}\n\n<b>Penalty Applied:</b> 10x turnover requirement (₹${turnoverPenalty.toFixed(2)}) applied to prevent exploitation.`);
      } else if (user.consecutiveWinDetections >= 2) {
        // Second offense: Permanent Block
        user.isBlocked = true;
        sendTelegramMessage(`🚫 <b>USER PERMANENTLY BLOCKED (REPEATED CONSECUTIVE WINS)</b>\n\nUser: <code>${userId}</code>\nConsecutive Wins: ${user.consecutiveWins}\n\n<b>Action:</b> Permanent Account Suspension.`);
      }
    }

    // RULE 2: Exceeded 50x deposit balance
    const totalDeposit = getUserTotalDeposit(db, userId);
    const depositBase = Math.max(97, totalDeposit); // default to 97 signup bonus if no deposit yet
    if (user.balance > depositBase * 50) {
      user.depositLimitDetections = (user.depositLimitDetections || 0) + 1;

      if (user.depositLimitDetections === 1) {
        // First offense: 10x turnover of current balance
        const turnoverPenalty = 10 * user.balance;
        user.wagerTarget = (user.wagerCurrent || 0) + turnoverPenalty;
        sendTelegramMessage(`🚨 <b>FAIR-PLAY ALERT: 50x DEPOSIT LIMIT EXCEEDED</b>\n\nUser: <code>${userId}</code>\nBalance: ₹${user.balance.toFixed(2)}\nTotal Deposits: ₹${totalDeposit.toFixed(2)}\nRatio: ${(user.balance / depositBase).toFixed(1)}x\n\n<b>Penalty Applied:</b> 10x turnover requirement (₹${turnoverPenalty.toFixed(2)}) applied.`);
      } else if (user.depositLimitDetections >= 2) {
        // Second offense: Permanent Block
        user.isBlocked = true;
        sendTelegramMessage(`🚫 <b>USER PERMANENTLY BLOCKED (REPEATED 50x LIMIT EXCEEDED)</b>\n\nUser: <code>${userId}</code>\nBalance: ₹${user.balance.toFixed(2)}\nTotal Deposits: ₹${totalDeposit.toFixed(2)}\n\n<b>Action:</b> Permanent Account Suspension.`);
      }
    }
  }

  saveDb(db);
  res.json({
    balance: user.balance,
    wagerTarget: user.wagerTarget,
    wagerCurrent: user.wagerCurrent,
    isBlocked: !!user.isBlocked,
  });
});

app.post("/api/deposit", async (req, res) => {
  const { userId, utr, amount } = req.body;
  const db = getDb();
  if (!db.users[userId])
    return res.status(404).json({ success: false, message: "User not found" });

  if (db.users[userId].isBlocked) {
    return res.status(403).json({ success: false, message: "Your account is blocked. Please contact support." });
  }

  const txId = "dep_" + Date.now();
  db.transactions[txId] = {
    type: "deposit",
    amount: Number(amount),
    userId,
    status: "pending",
    utr,
    date: new Date().toISOString(),
  };
  saveDb(db);

  const text = `💰 <b>NEW DEPOSIT REQUEST</b>\n\n<b>User:</b> ${userId}\n<b>Amount:</b> ₹${amount}\n<b>UTR:</b> <code>${utr}</code>`;
  const keyboard = [
    [
      { text: "✅ Approve", callback_data: `approve_${txId}` },
      { text: "❌ Reject", callback_data: `reject_${txId}` },
    ],
  ];

  await sendTelegramMessage(text, keyboard);
  res.json({ success: true, message: "Deposit request sent for verification" });
});

app.post("/api/withdraw", async (req, res) => {
  const { userId, upi, amount } = req.body;
  const db = getDb();
  const user = db.users[userId];

  if (!user)
    return res.status(404).json({ success: false, message: "User not found" });

  if (user.isBlocked) {
    return res.status(403).json({ success: false, message: "Your account is blocked. Please contact support." });
  }

  if (user.balance < amount) {
    return res
      .status(400)
      .json({ success: false, message: "Insufficient balance" });
  }

  if (!user.hasDeposited) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Please make your first deposit to unlock withdrawals.",
      });
  }

  const wagerRemaining = (user.wagerTarget || 0) - (user.wagerCurrent || 0);
  if (wagerRemaining > 0) {
    return res
      .status(400)
      .json({
        success: false,
        message: `Turnover incomplete! Remaining: ₹${wagerRemaining}`,
      });
  }

  if (amount < 500) {
    return res
      .status(400)
      .json({ success: false, message: "Minimum withdrawal is ₹500" });
  }

  // Deduct balance immediately
  user.balance -= amount;

  const txId = "wd_" + Date.now();
  db.transactions[txId] = {
    type: "withdraw",
    amount: Number(amount),
    userId,
    status: "pending",
    upi,
    date: new Date().toISOString(),
  };
  saveDb(db);

  const text = `💸 <b>NEW WITHDRAWAL REQUEST</b>\n\n<b>User:</b> ${userId}\n<b>Amount:</b> ₹${amount}\n<b>UPI ID:</b> <code>${upi}</code>\n\n<i>Please pay the user manually, then click Approve.</i>`;
  const keyboard = [
    [
      { text: "✅ Mark Paid", callback_data: `approve_${txId}` },
      { text: "❌ Reject (Refund)", callback_data: `reject_${txId}` },
    ],
  ];

  await sendTelegramMessage(text, keyboard);
  res.json({ success: true, message: "Withdrawal request submitted" });
});

app.get("/api/telegram/info", async (req, res) => {
  try {
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo`;
    const r = await fetch(url);
    const data = await r.json();
    res.json({ APP_URL, data });
  } catch (e: any) {
    res.json({ error: e.message });
  }
});

async function pollTelegramUpdates() {
  let lastUpdateId = 0;

  // First, delete any existing webhook to enable long polling
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/deleteWebhook`).catch(
    console.error,
  );
  console.log("Deleted Telegram webhook, starting long polling...");

  while (true) {
    try {
      const url = `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=30`;
      const r = await fetch(url);
      const data = await r.json();

      if (!data.ok) {
        console.error("Telegram polling returned not ok:", data);
        await new Promise((resolve) => setTimeout(resolve, 5000));
        continue;
      }

      if (data.ok && data.result) {
        for (const update of data.result) {
          lastUpdateId = update.update_id;

          if (update.callback_query) {
            const cb = update.callback_query;
            const cbData = cb.data;
            const [action, txIdType, txIdTimestamp] = cbData.split("_");
            const txId = `${txIdType}_${txIdTimestamp}`;

            const db = getDb();
            const tx = db.transactions[txId];

            if (!tx || tx.status !== "pending") {
              await answerCallbackQuery(
                cb.id,
                "Transaction already processed or not found.",
              );
              continue;
            }

            if (action === "approve") {
              tx.status = "approved";
              if (tx.type === "deposit") {
                const user = db.users[tx.userId];
                user.balance += tx.amount;
                user.wagerTarget = (user.wagerTarget || 0) + tx.amount * 2;
                user.hasDeposited = true;

                // Distribute level-based referral bonuses
                let currentReferrerId = user.referredBy;
                const bonusLevels = [0.05, 0.02, 0.01]; // L1: 5%, L2: 2%, L3: 1%

                for (let level = 0; level < bonusLevels.length; level++) {
                  if (!currentReferrerId) break;
                  const referrer = db.users[currentReferrerId];
                  if (!referrer) break;

                  const bonusAmt = tx.amount * bonusLevels[level];
                  if (bonusAmt > 0) {
                    referrer.balance += bonusAmt;
                    referrer.referralBonus =
                      (referrer.referralBonus || 0) + bonusAmt;

                    // Log promotional deposit commission transaction
                    const promoTxId = "promo_dep_" + Date.now() + Math.random().toString(36).substr(2, 5);
                    db.transactions[promoTxId] = {
                      type: "promo_dep",
                      amount: Number(bonusAmt.toFixed(4)),
                      userId: currentReferrerId,
                      status: "approved",
                      date: new Date().toISOString(),
                      description: `Level ${level + 1} commission from ${user.name || user.email}'s deposit (₹${tx.amount})`
                    };
                  }

                  currentReferrerId = referrer.referredBy; // move up the chain
                }
              }
              await answerCallbackQuery(cb.id, "Approved!");
            } else if (action === "reject") {
              tx.status = "rejected";
              if (tx.type === "withdraw") {
                // Refund and penalize
                const user = db.users[tx.userId];
                user.balance += tx.amount;
                user.wagerTarget = (user.wagerTarget || 0) + tx.amount * 3;
              }
              await answerCallbackQuery(cb.id, "Rejected!");
            }

            saveDb(db);

            // Edit message to remove buttons
            const editUrl = `https://api.telegram.org/bot${BOT_TOKEN}/editMessageText`;
            await fetch(editUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chat_id: cb.message.chat.id,
                message_id: cb.message.message_id,
                text:
                  cb.message.text +
                  `\n\n<b>Status:</b> ${action === "approve" ? "✅ APPROVED" : "❌ REJECTED"}`,
                parse_mode: "HTML",
              }),
            }).catch((e) => console.error("Telegram edit error", e));
          }
        }
      }
    } catch (e) {
      console.error("Polling error:", e);
      await new Promise((resolve) => setTimeout(resolve, 5000)); // wait 5s on error
    }
  }
}

async function startServer() {
  // Start polling in background
  pollTelegramUpdates();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
