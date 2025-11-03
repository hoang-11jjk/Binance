import { type FormEvent, useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { clearError, loginUser } from '../../slices/user/userAuthSlice';
import { hasMinLength, isRequired, isValidEmail } from '../../utils/validation';
import {
  clearStoredToken,
  loadRememberedEmail,
  loadRememberedPassword,
  saveRememberedEmail,
  saveRememberedPassword,
  setStoredToken,
} from '../../utils/authStorage';

interface FieldErrors {
  email?: string;
  password?: string;
}

const UserLogin = () => {
  const dispatch = useAppDispatch();
  const { status, error, isAuthenticated } = useAppSelector((state) => state.userAuth);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [fieldValid, setFieldValid] = useState<Record<string, boolean>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const resetFieldError = useCallback((field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }

      const updated = { ...prev };
      delete updated[field];
      return updated;
    });
  }, []);

  const validateField = useCallback((field: string, value: string) => {
    let isValid = false;
    let error = '';

    if (field === 'email') {
      if (!isRequired(value)) {
        error = 'Please enter your email address.';
      } else if (!isValidEmail(value)) {
        error = 'Please enter a valid email address.';
      } else {
        isValid = true;
      }
    } else if (field === 'password') {
      if (!isRequired(value)) {
        error = 'Please enter your password ...';
      } else if (!hasMinLength(value, 6)) {
        error = 'Password must be at least 6 characters.';
      } else {
        isValid = true;
      }
    }

    setFieldValid((prev) => ({ ...prev, [field]: isValid }));
    if (error) {
      setFieldErrors((prev) => ({ ...prev, [field]: error }));
    } else {
      resetFieldError(field as keyof FieldErrors);
    }
  }, [resetFieldError]);

  useEffect(() => {
    const savedEmail = loadRememberedEmail();
    const savedPassword = loadRememberedPassword();
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
      validateField('email', savedEmail);
    }
    if (savedPassword) {
      setPassword(savedPassword);
      validateField('password', savedPassword);
    }
    dispatch(clearError());
  }, [dispatch, validateField]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/user', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validateForm = () => {
    const errors: FieldErrors = {};

    if (!isRequired(email)) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email address.';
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
      const normalizedEmail = email.trim();
      const sanitizedPassword = password.trim();
      const loggedInUser = await dispatch(
        loginUser({ email: normalizedEmail, password: sanitizedPassword })
      ).unwrap();

      const sessionToken = `user-${loggedInUser.id}`;
      setStoredToken(sessionToken, rememberMe);
      
      if (rememberMe) {
        saveRememberedEmail(normalizedEmail.toLowerCase());
        saveRememberedPassword(sanitizedPassword);
      } else {
        saveRememberedEmail(null);
        saveRememberedPassword(null);
      }

      setSuccessMessage('Sign In Successfully');
      navigate('/user', { replace: true });
    } catch {
      clearStoredToken();
    }
  };

  const handleEmailChange = (value: string) => {
    if (error) {
      dispatch(clearError());
    }
    resetFieldError('email');
    setSuccessMessage('');
    setEmail(value);
    validateField('email', value);
  };

  const handlePasswordChange = (value: string) => {
    if (error) {
      dispatch(clearError());
    }
    resetFieldError('password');
    setSuccessMessage('');
    setPassword(value);
    validateField('password', value);
  };

  const isLoading = status === 'loading';

  return (
    <div className="w-full p-8 rounded-2xl bg-linear-to-br from-gray-900/95 via-gray-800/95 to-gray-900/95 backdrop-blur-md shadow-2xl border border-yellow-500/20 transition-all duration-300 hover:border-yellow-500/40 hover:shadow-yellow-500/10">
      <div className="relative mb-8">
        <h1 className="text-4xl font-bold text-center bg-linear-to-r from-yellow-400 via-yellow-500 to-amber-500 bg-clip-text text-transparent">
           Sign In
        </h1>
        <div className="absolute inset-x-0 -bottom-2 h-px bg-linear-to-r from-transparent via-yellow-500/50 to-transparent" />
      </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-900/30 border border-red-500/50 text-red-400 text-sm backdrop-blur-sm">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-3 rounded-lg bg-green-900/30 border border-green-500/50 text-green-400 text-sm backdrop-blur-sm">
            {successMessage}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <div className="relative">
              <input
                id="email"
                type="email"
                className={`w-full px-4 py-3 pr-12 rounded-lg bg-gray-800/50 border ${
                  fieldErrors.email
                    ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/30'
                    : fieldValid.email
                    ? 'border-green-500/50 focus:border-green-500 focus:ring-green-500/30'
                    : 'border-gray-700 focus:border-yellow-500 focus:ring-yellow-500/30'
                } text-gray-100 focus:ring-2 outline-none transition-all placeholder:text-gray-500 disabled:bg-gray-900/50 disabled:cursor-not-allowed`}
                placeholder="Email address ..."
                value={email}
                onChange={(event) => handleEmailChange(event.target.value)}
                autoComplete="email"
                disabled={isLoading}
              />
              {fieldValid.email && !fieldErrors.email && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <div className="h-5 mt-1.5">
              {fieldErrors.email && (
                <span className="text-xs text-red-400 block">{fieldErrors.email}</span>
              )}
            </div>
          </div>

          <div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className={`w-full px-4 py-3 pr-20 rounded-lg bg-gray-800/50 border ${
                  fieldErrors.password
                    ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/30'
                    : fieldValid.password
                    ? 'border-green-500/50 focus:border-green-500 focus:ring-green-500/30'
                    : 'border-gray-700 focus:border-yellow-500 focus:ring-yellow-500/30'
                } text-gray-100 focus:ring-2 outline-none transition-all placeholder:text-gray-500 disabled:bg-gray-900/50 disabled:cursor-not-allowed`}
                placeholder="Password ..."
                value={password}
                onChange={(event) => handlePasswordChange(event.target.value)}
                autoComplete="current-password"
                disabled={isLoading}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {fieldValid.password && !fieldErrors.password && (
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-yellow-400 transition-colors focus:outline-none"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <div className="h-5 mt-1.5">
              {fieldErrors.password && (
                <span className="text-xs text-red-400 block">{fieldErrors.password}</span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              id="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-700 bg-gray-800/50 text-yellow-500 focus:ring-2 focus:ring-yellow-500/30 focus:ring-offset-0 cursor-pointer transition-colors"
            />
            <label htmlFor="rememberMe" className="text-sm text-gray-300 cursor-pointer select-none">
              Remember me
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 bg-linear-to-r from-yellow-500 via-yellow-600 to-amber-600 hover:from-yellow-400 hover:via-yellow-500 hover:to-amber-500 text-gray-900 font-bold rounded-lg transition-all shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-yellow-500"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

      <div className="mt-6 text-center text-sm text-gray-400">
        Don't have account?{' '}
        <Link to="/auth/register" className="text-yellow-500 hover:text-yellow-400 hover:underline font-medium transition-colors">
          Sign Up Now
        </Link>
      </div>
    </div>
  );
};

export default UserLogin;
