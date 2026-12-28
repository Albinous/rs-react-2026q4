import { Link } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { selectCartItems, selectCartTotal } from '../features/cart/cart-slice';
import { CartItemRow } from '../features/cart/components/CartItemRow';
import { formatPrice } from '../utils/format-price';

export function CartPage() {
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);

  if (items.length === 0) {
    return (
      <section className="cart cart--empty">
        <h1 className="cart__title">Cart</h1>
        <p className="cart__empty-text">Your cart is empty.</p>
        <Link to="/" className="cart__link">
          Go to products
        </Link>
      </section>
    );
  }

  return (
    <section className="cart">
      <h1 className="cart__title">Cart</h1>
      <ul className="cart__list">
        {items.map((item) => (
          <CartItemRow key={item.id} item={item} />
        ))}
      </ul>
      <p className="cart__total">Total: {formatPrice(total)}</p>
    </section>
  );
}
