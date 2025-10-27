// Navbar.tsx
export default function Header() {
  return (
    <header className="sticky top-0 z-40 bg-indigo-600">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-12 items-center justify-between">
          {/* Left: brand/title */}
          <a href="/" className="flex items-center gap-2 text-white">
            <span className="text-xl leading-none">📒</span>
            <span className="text-sm sm:text-base font-medium">
              Tài Chính Cá Nhân K24_Rikkei
            </span>
          </a>

          {/* Right: account dropdown trigger */}
          <button className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-white/90 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/40">
            <span className="text-sm">Tài khoản</span>
            <svg
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
      <div className="h-[2px] bg-indigo-700/40" /> {/* line dưới nhẹ như ảnh */}
    </header>
  );
}
