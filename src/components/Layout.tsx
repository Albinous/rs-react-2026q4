import { NavLink, Outlet, useMatch } from 'react-router';
import { CHARACTER_PATH } from '../features/characters/paths';

export function Layout() {
  const characterMatch = useMatch(CHARACTER_PATH);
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
