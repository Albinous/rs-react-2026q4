import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { formatPrice } from '../../../utils/format-price';
import { addToCart, selectIsInCart } from '../../cart/cart-slice';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const isInCart = useAppSelector((state) => selectIsInCart(state, product.id));
  return (
    <article className="product-card" aria-label={product.title}>
      <img
        className="product-card__image"
        src={product.image}
        alt={product.title}
        width={120}
        height={120}
      />
      <h2 className="product-card__title">{product.title}</h2>
      <p className="product-card__category">{product.category}</p>
      <p className="product-card__price">{formatPrice(product.price)}</p>
      <button
        type="button"
        className={`product-card__button${isInCart ? ' product-card__button--added' : ''}`}
        disabled={isInCart}
        onClick={() => dispatch(addToCart(product))}
      >
        {isInCart ? 'In cart' : 'Add to cart'}
      </button>
    </article>
  );
}
