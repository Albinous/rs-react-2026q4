import { useLoaderData } from 'react-router';
import type { productsLoader } from '../features/products/products-loader';
import { ProductCard } from '../features/products/components/ProductCard';

export function ProductsPage() {
  const { products } = useLoaderData<typeof productsLoader>();

  return (
    <section>
      <h1>Products</h1>
      <ul className="products">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
