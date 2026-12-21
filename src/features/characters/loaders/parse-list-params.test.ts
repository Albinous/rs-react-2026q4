import { parseListParams } from './parse-list-params';

const parse = (query: string) => parseListParams(new URLSearchParams(query));

describe('parseListParams', () => {
  it.each(['', 'page=abc', 'page=0', 'page=1.5', 'page=02'])(
    'returns null page for "%s"',
    (query) => {
      expect(parse(query).page).toBeNull();
    },
  );

  it('returns a valid page', () => {
    expect(parse('page=3').page).toBe(3);
  });

  it('trims search', () => {
    expect(parse('page=1&search=%20rick%20').search).toBe('rick');
  });
});
