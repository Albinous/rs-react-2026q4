import { NavLink, Outlet, useNavigation } from 'react-router';
import { CartSummary } from '../features/cart/components/CartSummary';
import { ThemeToggle } from '../features/theme/ThemeToggle';

function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'layout__link layout__link--active' : 'layout__link';
}

export function Layout() {
  const navigation = useNavigation();
  return (
    <>
      <header className="layout__header">
        <nav className="layout__nav">
          <NavLink to="/" end className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/cart" className={navLinkClass}>
            Cart
          </NavLink>
        </nav>
        <div className="layout__actions">
          <CartSummary />
          <ThemeToggle />
        </div>
      </header>
      <main className="layout__main">
        {navigation.state === 'loading' && <output className="layout__loading">Loading...</output>}
        <Outlet />
      </main>
    </>
  );
}
