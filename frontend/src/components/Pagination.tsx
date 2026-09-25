import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

type PageToken = number | "ellipsis";

function getPageTokens(page: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const keep = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...keep].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const tokens: PageToken[] = [];
  let previous = 0;
  for (const current of sorted) {
    if (previous && current - previous > 1) {
      tokens.push("ellipsis");
    }
    tokens.push(current);
    previous = current;
  }

  return tokens;
}

const navButtonClassName =
  "flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 outline-none transition-colors hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const safeTotalPages = Math.max(totalPages, 1);
  const tokens = getPageTokens(page, safeTotalPages);

  return (
    <nav aria-label="Paginación" className="flex items-center justify-center gap-1">
      <button
        type="button"
        onClick={() => onPageChange(1)}
        disabled={page <= 1}
        aria-label="Primera página"
        className={navButtonClassName}
      >
        <ChevronsLeft size={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Página anterior"
        className={navButtonClassName}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>

      {tokens.map((token, index) =>
        token === "ellipsis" ? (
          <span key={`ellipsis-${index}`} className="px-1.5 text-sm text-gray-400">
            …
          </span>
        ) : (
          <button
            key={token}
            type="button"
            onClick={() => onPageChange(token)}
            aria-current={token === page ? "page" : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-orange-500 ${
              token === page
                ? "bg-orange-500 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {token}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= safeTotalPages}
        aria-label="Página siguiente"
        className={navButtonClassName}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onPageChange(safeTotalPages)}
        disabled={page >= safeTotalPages}
        aria-label="Última página"
        className={navButtonClassName}
      >
        <ChevronsRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
