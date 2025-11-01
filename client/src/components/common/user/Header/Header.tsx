import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useRedux';
import { logout } from '../../../../slices/user/userAuthSlice';
import { clearStoredToken } from '../../../../utils/authStorage';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.userAuth.user);

  const displayName =
    (user?.fullName && user.fullName.trim().length > 0 ? user.fullName : user?.email) ?? 'Account';

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handleClickAway = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickAway);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickAway);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleToggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const handleSignOut = () => {
    setIsMenuOpen(false);
    clearStoredToken();
    dispatch(logout());
    navigate('/auth/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-gray-900 border-b border-yellow-500/20 backdrop-blur-md shadow-xl">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">
        <div className="flex h-20 items-center justify-between">
          {/* Logo & Brand */}
          <a href="/" className="flex items-center gap-4 group">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-yellow-500 to-amber-600 shadow-lg shadow-yellow-500/30 transition-all group-hover:scale-105 group-hover:shadow-yellow-500/50">
              <span className="text-3xl leading-none">💰</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-linear-to-r from-yellow-400 via-yellow-500 to-amber-500 bg-clip-text text-transparent">
                Financial Manager
              </span>
              <span className="text-xs text-gray-400 font-medium">Smart financial management</span>
            </div>
          </a>

          {/* User Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={handleToggleMenu}
              className="inline-flex items-center gap-3 rounded-xl px-5 py-3 bg-gray-800/50 border border-gray-700 text-gray-100 transition-all hover:border-yellow-500/50 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-yellow-500/30 shadow-lg"
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-yellow-500 to-amber-600 text-gray-900 font-bold shadow-md">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-semibold hidden sm:block">{displayName}</span>
              <svg
                className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.24a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {isMenuOpen ? (
              <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl bg-gray-800 border border-yellow-500/20 shadow-2xl shadow-black/50 backdrop-blur-md">
                <div className="px-4 py-3 bg-gray-900/50 border-b border-gray-700/50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-yellow-500 to-amber-600 text-gray-900 font-bold shadow-md">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-100 truncate">
                        {displayName}
                      </p>
                      {user?.email ? (
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      ) : null}
                    </div>
                  </div>
                </div>
                
                <div className="p-2">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-medium text-gray-300 rounded-lg transition-all hover:bg-red-500/10 hover:text-red-400 group"
                  >
                    <svg
                      className="h-5 w-5 text-gray-400 group-hover:text-red-400 transition-colors"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" x2="9" y1="12" y2="12" />
                    </svg>
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
