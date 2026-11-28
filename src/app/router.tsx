import { createBrowserRouter } from 'react-router';

import { RequireAuth, RequireCapability } from '@/auth/guards';
import { ShuttlePage } from '@/features/shuttle/ShuttlePage';
import { WarehousePage } from '@/features/warehouse/WarehousePage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { RouteErrorPage } from '@/pages/RouteErrorPage';

import { AppLayout } from './AppLayout';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage />, errorElement: <RouteErrorPage /> },
  {
    element: <RequireAuth />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <WarehousePage /> },
          { path: 'shuttle', element: <ShuttlePage /> },
          {
            element: <RequireCapability capability="view_dashboard" />,
            children: [
              {
                path: 'dashboard',
                // Code-split: the charting library is only downloaded by users who open it.
                lazy: async () => ({
                  Component: (await import('@/features/dashboard/DashboardPage')).DashboardPage,
                }),
              },
            ],
          },
          {
            element: <RequireCapability capability="manage_users" />,
            children: [
              {
                path: 'users',
                lazy: async () => ({
                  Component: (await import('@/features/users/UsersPage')).UsersPage,
                }),
              },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
