import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { formatPrice } from '../../../utils/format-price';
import { addToCart, selectIsInCart } from '../../cart/cart-slice';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const isInCart = useAppSelector((state) => selectIsInCart(state, product.id));
  return (
    <article aria-label={product.title}>
      <img src={product.image} alt={product.title} width={120} height={120} />
      <h2>{product.title}</h2>
      <p>{product.category}</p>
      <p>{formatPrice(product.price)}</p>
      <button type="button" disabled={isInCart} onClick={() => dispatch(addToCart(product))}>
        {isInCart ? 'In cart' : 'Add to cart'}
      </button>
    </article>
  );
}
