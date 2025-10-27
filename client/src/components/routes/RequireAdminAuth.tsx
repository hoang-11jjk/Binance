import { type ReactElement, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppDispatch } from '../../hooks/useRedux';
import { logout } from '../../slices/admin/authSlice';

type RequireAdminAuthProps = {
  children: ReactElement;
};

const ADMIN_TOKEN_PREFIX = 'admin-';

const RequireAdminAuth = ({ children }: RequireAdminAuthProps) => {
  const location = useLocation();
  const dispatch = useAppDispatch();

  const token = localStorage.getItem('token');
  const hasValidToken = Boolean(token && token.startsWith(ADMIN_TOKEN_PREFIX));

  useEffect(() => {
    if (!hasValidToken) {
      dispatch(logout());
    }
  }, [dispatch, hasValidToken]);

  if (!hasValidToken) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
};

export default RequireAdminAuth;
