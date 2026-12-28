import { Link, type RouteObject } from 'react-router';
import { Layout } from '../components/Layout';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { RootError } from '../pages/RootError';
import { productsLoader } from '../features/products/products-loader';
import { ProductsError } from '../features/products/components/ProductsError';
import { ProductsLoading } from '../features/products/components/ProductsLoading';

function NotFound() {
  return (
    <section className="message">
      <h1 className="message__title">Page not found</h1>
      <Link to="/" className="message__action">
        Back to products
      </Link>
    </section>
  );
}

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <RootError />,
    children: [
      {
        index: true,
        element: <ProductsPage />,
        loader: productsLoader,
        errorElement: <ProductsError />,
        HydrateFallback: ProductsLoading,
      },
      { path: 'cart', element: <CartPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
