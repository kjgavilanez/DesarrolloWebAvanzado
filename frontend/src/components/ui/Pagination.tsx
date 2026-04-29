interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  className?: string;
  label?: string;
}

export default function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  className = '',
  label = 'elementos',
}: PaginationProps) {
  if (totalPages <= 1) {
    return (
      <div className={`flex flex-col gap-2 rounded-2xl border border-[#e2ddd6] bg-white px-4 py-3 text-sm text-[#6b6b6b] shadow-sm md:flex-row md:items-center md:justify-between ${className}`}>
        <span>
          Mostrando hasta {Math.min(total, limit)} {label}
        </span>
        <span>{total} en total</span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-3 rounded-2xl border border-[#e2ddd6] bg-white px-4 py-3 text-sm text-[#6b6b6b] shadow-sm md:flex-row md:items-center md:justify-between ${className}`}>
      <div className="flex flex-wrap items-center gap-3">
        <span>
          Página {page} de {totalPages}
        </span>
        <span>{total} {label}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={!page || page <= 1}
          className="rounded-full border border-[#e2ddd6] px-4 py-2 text-xs font-semibold text-[#1a1a1a] transition hover:bg-[#faf8f5] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Anterior
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="rounded-full bg-[#e63946] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#b82d38] disabled:cursor-not-allowed disabled:bg-[#d7cfc6]"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}
