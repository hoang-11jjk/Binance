import { type ReactElement, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { logout, setUser } from '../../slices/user/userAuthSlice';
import { getUserInformation } from '../features/user/Information/services/userInformationService';
import { clearStoredToken, getStoredToken } from '../../utils/authStorage';

type RequireUserAuthProps = {
  children: ReactElement;
};

const USER_TOKEN_PREFIX = 'user-';

const getUserIdFromToken = (token: string | null): string | null => {
  if (!token || !token.startsWith(USER_TOKEN_PREFIX)) {
    return null;
  }
  const userId = token.slice(USER_TOKEN_PREFIX.length);
  return userId.length > 0 ? userId : null;
};

const RequireUserAuth = ({ children }: RequireUserAuthProps) => {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.userAuth.user);

  const [isFetchingUser, setIsFetchingUser] = useState(false);
  const [hasTriedRestore, setHasTriedRestore] = useState(false);

  const token = getStoredToken();
  const userId = getUserIdFromToken(token);

  useEffect(() => {
    if (!userId) {
      clearStoredToken();
      dispatch(logout());
      return;
    }

    if (user && String(user.id) === userId) {
      setHasTriedRestore(true);
      return;
    }

    let isMounted = true;

    const restoreUser = async () => {
      setIsFetchingUser(true);
      try {
        const userData = await getUserInformation(userId);
        if (!isMounted) {
          return;
        }

        dispatch(setUser(userData));
        setHasTriedRestore(true);
      } catch {
        if (!isMounted) {
          return;
        }

        clearStoredToken();
        dispatch(logout());
      } finally {
        if (isMounted) {
          setIsFetchingUser(false);
        }
      }
    };

    void restoreUser();

    return () => {
      isMounted = false;
    };
  }, [dispatch, user, userId]);

  if (!userId) {
    return <Navigate to="/auth/login" replace state={{ from: location }} />;
  }

  if (!user && (isFetchingUser || !hasTriedRestore)) {
    return null;
  }

  return children;
};

export default RequireUserAuth;
