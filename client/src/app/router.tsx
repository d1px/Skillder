import { createBrowserRouter } from 'react-router';
import { DesignSystemPage } from '@/features/design-system/design-system-page';
import { HomePage } from '@/features/home/home-page';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/design',
    element: <DesignSystemPage />,
  },
]);
