import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useRedux';
import { logout } from '../../../../slices/user/userAuthSlice';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.userAuth.user);

  const displayName =
    (user?.fullName && user.fullName.trim().length > 0 ? user.fullName : user?.email) ?? 'Tài khoản';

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
    localStorage.removeItem('token');
    dispatch(logout());
    navigate('/user/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-indigo-600">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-12 items-center justify-between">
          <a href="/" className="flex items-center gap-2 text-white">
            <span className="text-xl leading-none">📒</span>
            <span className="text-sm font-medium sm:text-base">Tài Chính Cá Nhân K24_Rikkei</span>
          </a>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={handleToggleMenu}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-white/90 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-white/40"
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
            >
              <span className="text-sm">{displayName}</span>
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.24a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {isMenuOpen ? (
              <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-md bg-white shadow-lg ring-1 ring-black/5">
                <div className="px-3 py-2">
                  <p className="text-sm font-medium text-slate-900">{displayName}</p>
                  {user?.email ? <p className="text-xs text-slate-500">{user.email}</p> : null}
                </div>
                <div className="border-t border-slate-100" />
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" x2="9" y1="12" y2="12" />
                  </svg>
                  <span>Đăng xuất</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <div className="h-[2px] bg-indigo-700/40" />
    </header>
  );
};

export default Header;
