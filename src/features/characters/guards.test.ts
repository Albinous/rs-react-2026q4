import { isCharacter, isCharactersResponse } from './guards';

const validCharacter = {
  id: 1,
  name: 'Rick',
  image: 'rick.png',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
};

const validResponse = {
  info: { count: 1, pages: 1 },
  results: [validCharacter],
};

describe('isCharacter', () => {
  it('returns true for a valid character', () => {
    expect(isCharacter(validCharacter)).toBe(true);
  });
  it('returns false for null', () => {
    expect(isCharacter(null)).toBe(false);
  });
  it('returns false when a field is missing', () => {
    const { name: _name, ...withoutName } = validCharacter;
    expect(isCharacter(withoutName)).toBe(false);
  });
  it('returns false when a field has the wrong type', () => {
    const invalidCharacter = { ...validCharacter, id: '1' };
    expect(isCharacter(invalidCharacter)).toBe(false);
  });
  it('returns false for an unknown status', () => {
    const invalidCharacter = { ...validCharacter, status: 'Zombie' };
    expect(isCharacter(invalidCharacter)).toBe(false);
  });
});

describe('isCharactersResponse', () => {
  it('returns true for a valid response', () => {
    expect(isCharactersResponse(validResponse)).toBe(true);
  });
  it('returns false for null', () => {
    expect(isCharactersResponse(null)).toBe(false);
  });
  it('returns false when one result is invalid', () => {
    const invalidCharacter = { ...validCharacter, id: '1' };
    const invalidResponse = { ...validResponse, results: [validCharacter, invalidCharacter] };
    expect(isCharactersResponse(invalidResponse)).toBe(false);
  });
  it('returns false when results is not an array', () => {
    expect(isCharactersResponse({ ...validResponse, results: {} })).toBe(false);
  });
  it('returns false when info is not an object', () => {
    expect(isCharactersResponse({ ...validResponse, info: null })).toBe(false);
  });
  it('returns false when info has no pages', () => {
    const invalidInfo = { ...validResponse, info: { count: 1 } };
    expect(isCharactersResponse(invalidInfo)).toBe(false);
  });
});
