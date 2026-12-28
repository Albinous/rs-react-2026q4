import { Link, type RouteObject } from 'react-router';
import { Layout } from '../components/Layout';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { RootError } from '../pages/RootError';

function NotFound() {
  return (
    <section>
      <h1>Page not found</h1>
      <Link to="/">Back to products</Link>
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
      },
      { path: 'cart', element: <CartPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
