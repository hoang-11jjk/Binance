import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../../../hooks/useRedux';
import { logout } from '../../../../slices/admin/authSlice';
import '../../../../assets/css/admin/NavBar.css';
import ConfirmModal from '../ConfirmModal';

const NavBar = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSignOut = () => {
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    setConfirmOpen(false);
    dispatch(logout());
    localStorage.removeItem('token');
    // Keep remembered admin credentials so login form can auto-fill after sign out
    navigate('/admin/login', { replace: true });
  };

  const handleCancel = () => {
    setConfirmOpen(false);
  };

  return (
    <nav className="admin-navbar">
      {/* Navigation items */}
      <div className="navbar-nav">
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) =>
            `navbar-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <svg
            className="navbar-nav__icon"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/users"
          className={({ isActive }) =>
            `navbar-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <svg
            className="navbar-nav__icon"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          Users
        </NavLink>

        <NavLink
          to="/admin/category"
          className={({ isActive }) =>
            `navbar-nav__item ${isActive ? 'active' : ''}`
          }
        >
          <svg
            className="navbar-nav__icon"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" />
            <line x1="3" y1="12" x2="3.01" y2="12" />
            <line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
          Category
        </NavLink>
      </div>

      {/* Sign out footer */}
      <div className="navbar-footer">
        <button className="navbar-signout" onClick={handleSignOut}>
          <svg
            className="navbar-signout__icon"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign out
        </button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Confirm sign out"
        message="Are you sure you want to sign out?"
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </nav>
  );
};

export default NavBar;
