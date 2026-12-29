import { useLoaderData } from 'react-router';
import type { productsLoader } from '../features/products/products-loader';
import { ProductCard } from '../features/products/components/ProductCard';

export function ProductsPage() {
  const { products } = useLoaderData<typeof productsLoader>();

  return (
    <section className="products">
      <h1 className="products__title">Products</h1>
      <ul className="products__list">
        {products.map((product) => (
          <li key={product.id} className="products__item">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
