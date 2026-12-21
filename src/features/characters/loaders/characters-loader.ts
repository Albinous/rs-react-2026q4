import { redirect } from 'react-router';
import { ApiError } from '../../../utils/ApiError';
import { getCharacters } from '../api/characters-api';
import { parseListParams } from './parse-list-params';

export async function charactersLoader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const { page, search } = parseListParams(url.searchParams);

  if (page === null) {
    url.searchParams.set('page', '1');
    throw redirect(`${url.pathname}${url.search}`);
  }

  try {
    const data = await getCharacters(page, search, request.signal);
    return { characters: data.results, pages: data.info.pages, page, search };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { characters: [], pages: 0, page, search };
    }
    throw error;
  }
}
