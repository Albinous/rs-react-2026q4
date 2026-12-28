import { Link } from 'react-router';
import { useAppSelector } from '../../../app/hooks';
import { selectCartCount, selectCartTotal } from '../cart-slice';
import { formatPrice } from '../../../utils/format-price';

export function CartSummary() {
  const count = useAppSelector(selectCartCount);
  const total = useAppSelector(selectCartTotal);

  return (
    <Link
      to="/cart"
      className="cart-summary"
      aria-label={`Cart: ${count} items, ${formatPrice(total)}`}
    >
      🛒 {count} · {formatPrice(total)}
    </Link>
  );
}
