import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/admin/login.css';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { clearAuthError, loginAdmin, logout } from '../../slices/admin/authSlice';
import { hasMinLength, isRequired, isValidEmail } from '../../utils/validation';

interface FieldErrors {
  email?: string;
  password?: string;
}

const Login = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    localStorage.removeItem('token');
    dispatch(logout());
  }, [dispatch]);

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedAdminEmail');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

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
      errors.email = 'Please enter your email.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email.';
    }

    if (!isRequired(password)) {
      errors.password = 'Please enter your password.';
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
      const adminData = await dispatch(loginAdmin({ email, password })).unwrap();

      const sessionToken = `admin-${adminData.id}`;
      localStorage.setItem('token', sessionToken);

      if (rememberMe) {
        localStorage.setItem('rememberedAdminEmail', adminData.email);
      } else {
        localStorage.removeItem('rememberedAdminEmail');
      }

      setSuccessMessage(`Welcome back, ${adminData.fullName}!`);
      
      // Chuyển hướng đến dashboard sau khi đăng nhập thành công
      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 500);
    } catch {
      // Error state handled via Redux store.
      localStorage.removeItem('token');
    }
  };

  const handleEmailChange = (value: string) => {
    if (error) {
      dispatch(clearAuthError());
    }
    resetFieldError('email');
    setSuccessMessage('');
    setEmail(value);
  };

  const handlePasswordChange = (value: string) => {
    if (error) {
      dispatch(clearAuthError());
    }
    resetFieldError('password');
    setSuccessMessage('');
    setPassword(value);
  };

  const handleRememberChange = (checked: boolean) => {
    setRememberMe(checked);
    if (!checked) {
      localStorage.removeItem('rememberedAdminEmail');
    }
  };

  const isLoading = status === 'loading';

  return (
    <div className="login-page">
      <form className="login-form-container" onSubmit={handleSubmit}>
        <h1 className="login-title">
          Financial <span className="manager-text">Manager</span>
        </h1>

        <h2 className="login-heading">Please sign in</h2>

        {error && <div className="login-error">{error}</div>}
        {successMessage && <div className="login-success">{successMessage}</div>}

        <input
          type="email"
          className={`login-input-username ${fieldErrors.email ? 'error' : ''}`}
          placeholder="Please enter your email ..."
          value={email}
          onChange={(event) => handleEmailChange(event.target.value)}
          autoComplete="email"
        />
        {fieldErrors.email && (
          <span className="input-error-text username-error-text">{fieldErrors.email}</span>
        )}

        <input
          type="password"
          className={`login-input-password ${fieldErrors.password ? 'error' : ''}`}
          placeholder="Please enter your password ..."
          value={password}
          onChange={(event) => handlePasswordChange(event.target.value)}
          autoComplete="current-password"
        />
        {fieldErrors.password && (
          <span className="input-error-text password-error-text">{fieldErrors.password}</span>
        )}

        <div className="login-options-container">
          <div className="login-remember">
            <input
              type="checkbox"
              id="remember"
              className="login-checkbox"
              checked={rememberMe}
              onChange={(event) => handleRememberChange(event.target.checked)}
            />
            <label htmlFor="remember" className="login-remember-label">
              Remember me
            </label>
          </div>

          <div className="login-register-section">
            <span className="login-register-text">Do not have an account,</span>
            <a href="#" className="login-register-link">
              click here !
            </a>
          </div>
        </div>

        <button type="submit" className="login-button" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign in'}
        </button>

        <div className="login-footer">Ac 2025 - Rikkei Education</div>
      </form>
    </div>
  );
};

export default Login;
