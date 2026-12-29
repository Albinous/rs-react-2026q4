import { useAppDispatch } from '../../../app/hooks';
import { formatPrice } from '../../../utils/format-price';
import { decrementQuantity, incrementQuantity, removeFromCart, type CartItem } from '../cart-slice';

export function CartItemRow({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();

  return (
    <li className="cart-item" aria-label={item.title}>
      <img className="cart-item__image" src={item.image} alt={item.title} width={60} height={60} />
      <span className="cart-item__title">{item.title}</span>
      <button
        type="button"
        className="cart-item__button"
        aria-label={`Decrease ${item.title}`}
        disabled={item.quantity === 1}
        onClick={() => dispatch(decrementQuantity(item.id))}
      >
        -
      </button>
      <output className="cart-item__quantity" aria-label={`Quantity of ${item.title}`}>
        {item.quantity}
      </output>
      <button
        type="button"
        className="cart-item__button"
        aria-label={`Increase ${item.title}`}
        onClick={() => dispatch(incrementQuantity(item.id))}
      >
        +
      </button>
      <span className="cart-item__price">{formatPrice(item.quantity * item.price)}</span>
      <button
        type="button"
        className="cart-item__button cart-item__button--remove"
        aria-label={`Remove ${item.title}`}
        onClick={() => dispatch(removeFromCart(item.id))}
      >
        ✕
      </button>
    </li>
  );
}
