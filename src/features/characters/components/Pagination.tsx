import { Link, useSearchParams } from 'react-router';

interface PaginationProps {
  page: number;
  pages: number;
}

export function Pagination({ page, pages }: PaginationProps) {
  const [searchParams] = useSearchParams();

  if (pages <= 1) return null;

  const pageLink = (target: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(target));
    return { pathname: '/', search: `?${params}` };
  };

  return (
    <nav aria-label="Pagination">
      {page > 1 && (
        <Link to={pageLink(page - 1)} aria-label="Prev">
          ←
        </Link>
      )}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Link to={pageLink(page + 1)} aria-label="Next">
          →
        </Link>
      )}
    </nav>
  );
}
