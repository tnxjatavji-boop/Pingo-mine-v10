import { useState, useEffect } from "react";

type ToastItem = {
  id: number;
  message: string;
};

let addToast: (msg: string) => void;

export function toast(message: string) {
  if (addToast) {
    addToast(message);
  }
}

export function ToastProvider() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    addToast = (message: string) => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    };
  }, []);

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none w-full max-w-xs px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-neutral-900 border border-white/10 text-neutral-200 px-4 py-3 rounded-lg text-sm font-medium shadow-2xl text-center animate-in slide-in-from-top-4 fade-in duration-300 mx-auto w-full"
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
