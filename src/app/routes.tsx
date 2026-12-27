import { Link, type RouteObject } from 'react-router';
import { Layout } from '../components/Layout';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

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
    errorElement: <NotFound />,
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
