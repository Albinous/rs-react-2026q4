import { NavLink, Outlet, useMatch } from 'react-router';

export function Layout() {
  const characterMatch = useMatch('/character/:id');
  return (
    <>
      <header>
        <nav>
          <NavLink
            to="/"
            className={({ isActive }) => (isActive || characterMatch !== null ? 'active' : '')}
          >
            Characters
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
