import '../../../../assets/css/admin/Header.css';

const Header = () => {
  return (
    <header className="admin-header">
      <div className="admin-brand">
        Financial <span className="admin-brand__accent">Manager</span>
      </div>

      <div className="admin-actions">
        <div className="admin-avatar" aria-label="User">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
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
      </div>
    </header>
  );
};

export default Header;
