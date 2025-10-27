import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../assets/css/user/login.css';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { clearError, loginUser, logout } from '../../slices/user/userAuthSlice';
import { hasMinLength, isRequired } from '../../utils/validation';

interface FieldErrors {
  email?: string;
  password?: string;
}

const UserLogin = () => {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((state) => state.userAuth);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    localStorage.removeItem('token');
    dispatch(logout());
    dispatch(clearError());
  }, [dispatch]);

  const resetFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }

      const updated = { ...prev };
      delete updated[field];
      return updated;
    });
  };

  const validateForm = () => {
    const errors: FieldErrors = {};

    if (!isRequired(email)) {
      errors.email = 'Please enter your username ...';
    }

    if (!isRequired(password)) {
      errors.password = 'Please enter your password ...';
    } else if (!hasMinLength(password, 6)) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage('');

    if (!validateForm()) {
      return;
    }

    try {
      const loggedInUser = await dispatch(loginUser({ email, password })).unwrap();

      const sessionToken = `user-${loggedInUser.id}`;
      localStorage.setItem('token', sessionToken);

      setSuccessMessage(`Sign In Successfully`);
      navigate('/user', { replace: true });
    } catch {
      localStorage.removeItem('token');
    }
  };

  const handleEmailChange = (value: string) => {
    if (error) {
      dispatch(clearError());
    }
    resetFieldError('email');
    setSuccessMessage('');
    setEmail(value);
  };

  const handlePasswordChange = (value: string) => {
    if (error) {
      dispatch(clearError());
    }
    resetFieldError('password');
    setSuccessMessage('');
    setPassword(value);
  };

  const isLoading = status === 'loading';

  return (
    <div className="user-login-page">
      <div className="user-login-form-container">
        <h1 className="user-login-title">🔐 Sign In</h1>

        {error && <div className="user-login-error">{error}</div>}
        {successMessage && <div className="user-login-success">{successMessage}</div>}

        <form className="user-login-form" onSubmit={handleSubmit}>
          <div className="user-login-field">
            <input
              id="email"
              type="text"
              className={`user-login-input ${fieldErrors.email ? 'error' : ''}`}
              placeholder="username ..."
              value={email}
              onChange={(event) => handleEmailChange(event.target.value)}
              autoComplete="email"
              disabled={isLoading}
            />
            {fieldErrors.email && <span className="user-login-field-error">{fieldErrors.email}</span>}
          </div>

          <div className="user-login-field">
            <input
              id="password"
              type="password"
              className={`user-login-input ${fieldErrors.password ? 'error' : ''}`}
              placeholder="Password ..."
              value={password}
              onChange={(event) => handlePasswordChange(event.target.value)}
              autoComplete="current-password"
              disabled={isLoading}
            />
            {fieldErrors.password && (
              <span className="user-login-field-error">{fieldErrors.password}</span>
            )}
          </div>

          <button type="submit" className="user-login-button" disabled={isLoading}>
            <span className="user-login-button-text">
              {isLoading ? 'Signing in...' : 'Sign In'}
            </span>
          </button>
        </form>

        <div className="user-login-footer">
          Don't have account?
          <Link to="/user/register" className="user-login-signup-link">
            Sign Up Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
