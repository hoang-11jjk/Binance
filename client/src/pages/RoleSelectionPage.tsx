import { useNavigate } from 'react-router-dom';
import '../assets/css/RoleSelection.css';

const RoleSelectionPage = () => {
  const navigate = useNavigate();

  return (
    <div className="role-selection-page">
      <div className="role-selection__header">
        <h1 className="role-selection__title">Financial Manager</h1>
        <p className="role-selection__subtitle">Please select your role to continue</p>
      </div>

      <div className="role-selection__cards">
        {/* Admin Card */}
        <div className="role-card role-card--admin" onClick={() => navigate('/admin/login')}>
          <div className="role-card__icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h2 className="role-card__title">Admin</h2>
          <p className="role-card__description">
            Access admin dashboard to manage users, categories, and system settings
          </p>
          <button className="role-card__button">Sign in as Admin</button>
        </div>

        {/* User Card */}
        <div className="role-card role-card--user" onClick={() => navigate('/user/login')}>
          <div className="role-card__icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h2 className="role-card__title">User</h2>
          <p className="role-card__description">
            Access your personal dashboard to manage finances and track expenses
          </p>
          <button className="role-card__button">Sign in as User</button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;
