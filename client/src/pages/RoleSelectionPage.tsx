import { Link } from 'react-router-dom';
import '../assets/css/RoleSelection.css';

const RoleSelectionPage = () => {
  return (
    <div className="role-selection-page">
      <div className="role-selection-container">
        <div className="role-selection-header">
          <h1 className="role-selection-title">Financial Manager</h1>
          <p className="role-selection-subtitle">Choose your role to continue</p>
        </div>

        <div className="role-cards-container">
          {/* Admin Card */}
          <Link to="/admin/login" className="role-card">
            <div className="role-card-icon admin">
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
            <h2 className="role-card-title">Admin</h2>
            <p className="role-card-description">
              Manage users, categories, and view comprehensive reports
            </p>
            <svg
              className="role-card-arrow"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>

          {/* User Card */}
          <Link to="/user/login" className="role-card">
            <div className="role-card-icon user">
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
            <h2 className="role-card-title">User</h2>
            <p className="role-card-description">
              Track your personal finances and manage your transactions
            </p>
            <svg
              className="role-card-arrow"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;
