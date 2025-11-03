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
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    localStorage.removeItem('token');
    dispatch(logout());
  }, [dispatch]);

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedAdminEmail');
    const savedPassword = localStorage.getItem('rememberedAdminPassword');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
    if (savedPassword) {
      setPassword(savedPassword);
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
        localStorage.setItem('rememberedAdminPassword', password);
      } else {
        localStorage.removeItem('rememberedAdminEmail');
        localStorage.removeItem('rememberedAdminPassword');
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
      localStorage.removeItem('rememberedAdminPassword');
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

        <div style={{ position: 'relative' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            className={`login-input-password ${fieldErrors.password ? 'error' : ''}`}
            placeholder="Please enter your password ..."
            value={password}
            onChange={(event) => handlePasswordChange(event.target.value)}
            autoComplete="current-password"
            style={{ paddingRight: '40px' }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#666',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#333'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#666'}
          >
            {showPassword ? (
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            ) : (
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>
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
