import { NavLink, Outlet } from 'react-router';
import { CartSummary } from '../features/cart/components/CartSummary';
import { ThemeToggle } from '../features/theme/ThemeToggle';

export function Layout() {
  return (
    <>
      <header>
        <nav>
          <NavLink to="/" end>
            Products
          </NavLink>
          <NavLink to="/cart">Cart</NavLink>
        </nav>
        <CartSummary />
        <ThemeToggle />
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
