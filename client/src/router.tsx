import { Navigate, createBrowserRouter } from 'react-router-dom'
import App from './App'
import LoginPage from './pages/admin/loginPage'
import DashboardPage from './pages/admin/DashboardPage'
import UsersPage from './pages/admin/UsersPage'
import CategoryPage from './pages/admin/CategoryPage'
import AdminLayout from './layouts/admin'
import UserLayout from './layouts/user'
import UserLoginPage from './pages/user/UserLoginPage'
import UserRegisterPage from './pages/user/UserRegisterPage'
import AuthLayout from './layouts/auth/AuthLayout'
import UserInformationPage from './pages/user/UserInformationPage'
import UserCategoryPage from './pages/user/UserCategoryPage'
import UserHistoryPage from './pages/user/UserHistoryPage'
import RoleSelectionPage from './pages/RoleSelectionPage'
import RequireAdminAuth from './components/routes/RequireAdminAuth'
import RequireUserAuth from './components/routes/RequireUserAuth'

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
      // New auth route group with persistent background
      {
        path: 'auth',
        element: <AuthLayout />,
        children: [
          { path: 'login', element: <UserLoginPage /> },
          { path: 'register', element: <UserRegisterPage /> },
        ],
      },
      // Backward-compatible redirects from old paths
      { path: 'user/login', element: <Navigate to="/auth/login" replace /> },
      { path: 'user/register', element: <Navigate to="/auth/register" replace /> },
      {
        path: 'user',
        element: (
          <RequireUserAuth>
            <UserLayout />
          </RequireUserAuth>
        ),
        children: [
          {
            index: true,
            element: <UserInformationPage />,
          },
          {
            path: 'information',
            element: <UserInformationPage />,
          },
          {
            path: 'categories',
            element: <UserCategoryPage />,
          },
          {
            path: 'history',
            element: <UserHistoryPage />,
          },
        ],
      },
      {
        path: 'admin',
        element: (
          <RequireAdminAuth>
            <AdminLayout />
          </RequireAdminAuth>
        ),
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
        element: <Navigate to="/" replace />,
      },
    ],
  },
])
