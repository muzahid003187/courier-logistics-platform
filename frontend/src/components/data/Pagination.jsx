import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { PAGE_SIZE_OPTIONS } from '../../utils/constants';

export default function Pagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}) {
  if (total === 0) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  const pageNumbers = [];
  const delta = 2;
  const left = Math.max(1, page - delta);
  const right = Math.min(totalPages, page + delta);
  for (let i = left; i <= right; i += 1) pageNumbers.push(i);

  return (
    <div className="px-4 py-3.5 border-t border-base-300 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-3 text-xs sm:text-sm text-base-content/65">
        <span>
          Showing <strong className="text-base-content">{startItem}</strong>–
          <strong className="text-base-content">{endItem}</strong> of{' '}
          <strong className="text-base-content">{total}</strong>
        </span>
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline">Rows:</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="select select-bordered select-xs rounded-lg"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="join">
        <button
          type="button"
          className="join-item btn btn-sm btn-ghost border border-base-300"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <FiChevronLeft className="w-4 h-4" />
        </button>

        {left > 1 && (
          <>
            <button
              type="button"
              className="join-item btn btn-sm btn-ghost border border-base-300"
              onClick={() => onPageChange(1)}
            >
              1
            </button>
            {left > 2 && (
              <span className="join-item btn btn-sm btn-disabled bg-base-100 border border-base-300">
                …
              </span>
            )}
          </>
        )}

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            className={`join-item btn btn-sm border border-base-300 ${
              num === page ? 'btn-primary' : 'btn-ghost'
            }`}
          >
            {num}
          </button>
        ))}

        {right < totalPages && (
          <>
            {right < totalPages - 1 && (
              <span className="join-item btn btn-sm btn-disabled bg-base-100 border border-base-300">
                …
              </span>
            )}
            <button
              type="button"
              className="join-item btn btn-sm btn-ghost border border-base-300"
              onClick={() => onPageChange(totalPages)}
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          type="button"
          className="join-item btn btn-sm btn-ghost border border-base-300"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <FiChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
