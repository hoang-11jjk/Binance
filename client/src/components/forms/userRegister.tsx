import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/user/register.css';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { clearError, registerUser } from '../../slices/user/userAuthSlice';
import { hasMinLength, isRequired } from '../../utils/validation';

interface FieldErrors {
  username?: string;
  password?: string;
  confirmPassword?: string;
}

const UserRegister = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error } = useAppSelector((state) => state.userAuth);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

    if (!isRequired(confirmPassword)) {
      errors.confirmPassword = 'Please enter your confirm password ...';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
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
      await dispatch(registerUser({ username, password })).unwrap();
      setSuccessMessage('Sign Up Successfully');
      
      // Clear form
      setUsername('');
      setPassword('');
      setConfirmPassword('');
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/user/login');
      }, 2000);
    } catch {
      // Error handled by Redux store
    }
  };

  const handleUsernameChange = (value: string) => {
    if (error) {
      dispatch(clearError());
    }
    resetFieldError('username');
    setSuccessMessage('');
    setUsername(value);
  };

  const handlePasswordChange = (value: string) => {
    if (error) {
      dispatch(clearError());
    }
    resetFieldError('password');
    setSuccessMessage('');
    setPassword(value);
  };

  const handleConfirmPasswordChange = (value: string) => {
    if (error) {
      dispatch(clearError());
    }
    resetFieldError('confirmPassword');
    setSuccessMessage('');
    setConfirmPassword(value);
  };

  const isLoading = status === 'loading';

  return (
    <div className="register-page">
      <div className="register-form-container">
        <h1 className="register-title">Sign Up</h1>

        {successMessage && <div className="register-success-message">{successMessage}</div>}
        {error && <div className="register-error-message">{error}</div>}

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="register-input-group">
            <input
              type="text"
              className={`register-input ${fieldErrors.username ? 'error' : ''}`}
              placeholder="Username here ..."
              value={username}
              onChange={(e) => handleUsernameChange(e.target.value)}
              disabled={isLoading}
            />
            {fieldErrors.username && (
              <span className="register-field-error">{fieldErrors.username}</span>
            )}
          </div>

          <div className="register-input-group">
            <input
              type="password"
              className={`register-input ${fieldErrors.password ? 'error' : ''}`}
              placeholder="Password here ..."
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              disabled={isLoading}
            />
            {fieldErrors.password && (
              <span className="register-field-error">{fieldErrors.password}</span>
            )}
          </div>

          <div className="register-input-group">
            <input
              type="password"
              className={`register-input ${fieldErrors.confirmPassword ? 'error' : ''}`}
              placeholder="Confirm password here ..."
              value={confirmPassword}
              onChange={(e) => handleConfirmPasswordChange(e.target.value)}
              disabled={isLoading}
            />
            {fieldErrors.confirmPassword && (
              <span className="register-field-error">{fieldErrors.confirmPassword}</span>
            )}
          </div>

          <button type="submit" className="register-button" disabled={isLoading}>
            <span className="register-button-text">
              {isLoading ? 'Signing Up...' : 'Sign Up'}
            </span>
          </button>
        </form>

        <div className="register-footer">
          You have account?
          <a href="/user/login" className="register-signin-link">
            Sign In
          </a>
        </div>
      </div>
    </div>
  );
};

export default UserRegister;
