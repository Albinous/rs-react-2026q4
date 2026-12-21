import { POSITIVE_INTEGER_PATTERN } from '../../../utils/positive-integer';

export function parseListParams(searchParams: URLSearchParams) {
  const rawPage = searchParams.get('page') ?? '';
  const page = POSITIVE_INTEGER_PATTERN.test(rawPage) ? Number(rawPage) : null;
  const search = (searchParams.get('search') ?? '').trim();

  return { page, search };
}
