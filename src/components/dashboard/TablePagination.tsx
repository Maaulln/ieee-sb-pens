"use client";

type TablePaginationProps = {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (next: number) => void;
};

export default function TablePagination({ page, totalPages, totalItems, onPageChange }: TablePaginationProps) {
  if (totalItems === 0) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
      <p className="text-xs text-white/60">
        Halaman {page} / {Math.max(1, totalPages)}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="text-xs px-3 py-1.5 rounded-lg border border-white/20 disabled:opacity-40"
        >
          Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="text-xs px-3 py-1.5 rounded-lg border border-white/20 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
