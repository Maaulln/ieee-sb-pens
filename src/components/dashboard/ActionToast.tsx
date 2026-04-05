"use client";

type ActionToastProps = {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
};

export default function ActionToast({ message, type = "success", onClose }: ActionToastProps) {
  return (
    <div
      className={`fixed bottom-4 right-4 z-[70] max-w-sm rounded-xl border px-4 py-3 text-sm shadow-lg ${
        type === "success"
          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
          : "bg-red-500/15 border-red-500/40 text-red-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p>{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-white/70 hover:text-white transition-colors"
          aria-label="Tutup notifikasi"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
