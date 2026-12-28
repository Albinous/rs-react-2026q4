import { useAppDispatch } from '../../../app/hooks';
import { formatPrice } from '../../../utils/format-price';
import { decrementQuantity, incrementQuantity, removeFromCart, type CartItem } from '../cart-slice';

export function CartItemRow({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();

  return (
    <li aria-label={item.title}>
      <img src={item.image} alt={item.title} width={60} height={60} />
      <span>{item.title}</span>
      <button
        type="button"
        aria-label={`Decrease ${item.title}`}
        disabled={item.quantity === 1}
        onClick={() => dispatch(decrementQuantity(item.id))}
      >
        -
      </button>
      <output aria-label={`Quantity of ${item.title}`}>{item.quantity}</output>
      <button
        type="button"
        aria-label={`Increase ${item.title}`}
        onClick={() => dispatch(incrementQuantity(item.id))}
      >
        +
      </button>
      <span>{formatPrice(item.quantity * item.price)}</span>
      <button
        type="button"
        aria-label={`Remove ${item.title}`}
        onClick={() => dispatch(removeFromCart(item.id))}
      >
        ✕
      </button>
    </li>
  );
}
