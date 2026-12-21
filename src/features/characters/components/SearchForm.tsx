import { Form } from 'react-router';

export function SearchForm({ search }: { search: string }) {
  return (
    <search>
      <Form action="/">
        <input
          key={search}
          name="search"
          type="search"
          defaultValue={search}
          aria-label="Search characters"
        />
        <button type="submit">Search</button>
      </Form>
    </search>
  );
}
