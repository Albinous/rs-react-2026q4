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
      <section>
        <h1>Cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/">Go to products</Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Cart</h1>
      <ul className="cart">
        {items.map((item) => (
          <CartItemRow key={item.id} item={item} />
        ))}
      </ul>
      <p>Total: {formatPrice(total)}</p>
    </section>
  );
}
