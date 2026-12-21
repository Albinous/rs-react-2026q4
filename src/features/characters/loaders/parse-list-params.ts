const PAGE_PATTERN = /^[1-9]\d*$/u;

export function parseListParams(searchParams: URLSearchParams) {
  const rawPage = searchParams.get('page') ?? '';
  const page = PAGE_PATTERN.test(rawPage) ? Number(rawPage) : null;
  const search = (searchParams.get('search') ?? '').trim();

  return { page, search };
}
