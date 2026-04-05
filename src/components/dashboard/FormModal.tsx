"use client";

type FormModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

export default function FormModal({ open, title, onClose, children }: FormModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] px-4 py-6 md:py-10 overflow-y-auto">
      <button type="button" className="absolute inset-0 bg-black/60" onClick={onClose} aria-label="Tutup modal" />
      <div
        className="relative mx-auto w-full max-w-2xl rounded-2xl p-4 md:p-5"
        style={{
          background: "rgba(13,13,26,0.92)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white">{title}</h3>
          <button type="button" onClick={onClose} className="text-white/70 hover:text-white text-sm">
            Tutup
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
