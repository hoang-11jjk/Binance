import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/user/login.css';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { clearUserAuthError, loginUser } from '../../slices/user/userAuthSlice';
import { hasMinLength, isRequired } from '../../utils/validation';

interface FieldErrors {
  username?: string;
  password?: string;
}

const UserLogin = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error } = useAppSelector((state) => state.userAuth);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [successMessage, setSuccessMessage] = useState('');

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

    if (!isRequired(username)) {
      errors.username = 'Please enter your username ...';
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
      const userData = await dispatch(loginUser({ username, password })).unwrap();

      const sessionToken = `user-${userData.id}`;
      localStorage.setItem('userToken', sessionToken);

      setSuccessMessage('Sign Up Successfully');

      // Redirect to user dashboard or home after successful login
      setTimeout(() => {
        navigate('/user/dashboard');
      }, 500);
    } catch {
      // Error state handled via Redux store.
      localStorage.removeItem('userToken');
    }
  };

  const handleUsernameChange = (value: string) => {
    if (error) {
      dispatch(clearUserAuthError());
    }
    resetFieldError('username');
    setSuccessMessage('');
    setUsername(value);
  };

  const handlePasswordChange = (value: string) => {
    if (error) {
      dispatch(clearUserAuthError());
    }
    resetFieldError('password');
    setSuccessMessage('');
    setPassword(value);
  };

  const isLoading = status === 'loading';

  return (
    <div className="user-login-page">
      <form className="user-login-form" onSubmit={handleSubmit}>
        <h1 className="user-login-form__title">Sign Up</h1>

        {error && <div className="user-login-form__error">{error}</div>}
        {successMessage && <div className="user-login-form__success">{successMessage}</div>}

        <div className="user-login-form__group">
          <input
            type="text"
            className={`user-login-form__input ${fieldErrors.username ? 'error' : ''}`}
            placeholder="Username here ..."
            value={username}
            onChange={(event) => handleUsernameChange(event.target.value)}
            autoComplete="username"
          />
          {fieldErrors.username && (
            <span className="user-login-form__field-error">{fieldErrors.username}</span>
          )}
        </div>

        <div className="user-login-form__group">
          <input
            type="password"
            className={`user-login-form__input ${fieldErrors.password ? 'error' : ''}`}
            placeholder="Password here ..."
            value={password}
            onChange={(event) => handlePasswordChange(event.target.value)}
            autoComplete="current-password"
          />
          {fieldErrors.password && (
            <span className="user-login-form__field-error">{fieldErrors.password}</span>
          )}
        </div>

        <button type="submit" className="user-login-form__button" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign Up'}
        </button>

        <div className="user-login-form__footer">
          You have account?
          <a href="#" className="user-login-form__footer-link">
            Sign in
          </a>
        </div>
      </form>
    </div>
  );
};

export default UserLogin;
