import { Link } from 'react-router-dom';
import Threads from '@/components/ui/Background/Background';
import TiltedCard from '@/components/ui/Card/Card';

const RoleSelectionPage = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black px-5 py-10">
      <div className="relative w-full h-[600px]">
        <Threads amplitude={1} distance={0} enableMouseInteraction={true} />
        {/* Overlay container inside background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="max-w-[900px] w-full pointer-events-auto">
            <div className="text-center mb-12">
              <h1 className="text-[42px] md:text-5xl font-extrabold text-white mb-3 drop-shadow-sm">
                Financial Manager
              </h1>
              <p className="text-lg text-white/90">
                Choose your role to continue
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-[400px] md:max-w-none mx-auto">
              {/* Admin Card */}
              <Link to="/admin/login" className="group flex justify-center">
                <TiltedCard
                  imageSrc="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=80"
                  altText="Admin Dashboard"
                  captionText="Admin - Manage System"
                  containerHeight="300px"
                  containerWidth="300px"
                  imageHeight="300px"
                  imageWidth="300px"
                  rotateAmplitude={12}
                  scaleOnHover={1.15}
                  showMobileWarning={false}
                  showTooltip={true}
                  displayOverlayContent={true}
                  overlayContent={
                    <div className="w-[300px] h-[300px] flex flex-col items-center justify-center bg-linear-to-br from-[#667eea]/90 to-[#764ba2]/90 rounded-[15px] text-white p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mb-4">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-8 h-8"
                        >
                          <path d="M12 2L2 7l10 5 10-5-10-5z" />
                          <path d="M2 17l10 5 10-5" />
                          <path d="M2 12l10 5 10-5" />
                        </svg>
                      </div>
                      <h2 className="text-2xl font-bold mb-2">Admin</h2>
                      <p className="text-sm text-white/90">
                        Manage users, categories, and reports
                      </p>
                    </div>
                  }
                />
              </Link>

              {/* User Card */}
              <Link to="/user/login" className="group flex justify-center">
                <TiltedCard
                  imageSrc="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&q=80"
                  altText="User Dashboard"
                  captionText="User - Track Finances"
                  containerHeight="300px"
                  containerWidth="300px"
                  imageHeight="300px"
                  imageWidth="300px"
                  rotateAmplitude={12}
                  scaleOnHover={1.15}
                  showMobileWarning={false}
                  showTooltip={true}
                  displayOverlayContent={true}
                  overlayContent={
                    <div className="w-[300px] h-[300px] flex flex-col items-center justify-center bg-linear-to-br from-[#f093fb]/90 to-[#f5576c]/90 rounded-[15px] text-white p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mb-4">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-8 h-8"
                        >
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </div>
                      <h2 className="text-2xl font-bold mb-2">User</h2>
                      <p className="text-sm text-white/90">
                        Track finances and transactions
                      </p>
                    </div>
                  }
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;
