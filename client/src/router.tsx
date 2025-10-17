import { createBrowserRouter } from 'react-router-dom'
import App from './App'
import LoginPage from './pages/admin/loginPage'
import DashboardPage from './pages/admin/DashboardPage'
import UsersPage from './pages/admin/UsersPage'
import CategoryPage from './pages/admin/CategoryPage'
import AdminLayout from './layouts/AdminLayout'
import UserLoginPage from './pages/user/UserLoginPage'
import RoleSelectionPage from './pages/RoleSelectionPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <RoleSelectionPage />,
      },
      {
        path: 'admin/login',
        element: <LoginPage />,
      },
      {
        path: 'user/login',
        element: <UserLoginPage />,
      },
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          {
            path: 'dashboard',
            element: <DashboardPage />,
          },
          {
            path: 'users',
            element: <UsersPage />,
          },
          {
            path: 'category',
            element: <CategoryPage />,
          },
        ],
      },
      {
        path: '*',
        element: <RoleSelectionPage />,
      },
    ],
  },
])
