import { data, type Params } from 'react-router';
import { ApiError } from '../../../utils/ApiError';
import { getCharacter } from '../api/characters-api';
import { POSITIVE_INTEGER_PATTERN } from '../../../utils/positive-integer';

const NOT_FOUND = 'Character not found';

export async function characterLoader({ params, request }: { params: Params; request: Request }) {
  const id = params.id ?? '';

  if (!POSITIVE_INTEGER_PATTERN.test(id)) {
    throw data(NOT_FOUND, { status: 404 });
  }

  try {
    return await getCharacter(Number(id), request.signal);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw data(NOT_FOUND, { status: 404 });
    }
    throw error;
  }
}
