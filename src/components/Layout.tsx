import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header>
        <nav>
          <NavLink to="/">Characters</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
