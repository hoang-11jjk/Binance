import { Outlet, useLocation } from 'react-router-dom';
import AuthVideoBackground from '../../components/ui/Background/AuthVideoBackground';
import { CLOUDINARY_CLOUD_NAME } from '../../config/cloudinary';
import { AnimatePresence, motion } from 'motion/react';

export default function AuthLayout() {
  const location = useLocation();
  return (
    <div className="relative min-h-dvh">
      <AuthVideoBackground
        cloudName={CLOUDINARY_CLOUD_NAME}
        publicId="219832_tiny_mrgwjg"
        profile="cld-default"
      />

      <div className="relative z-10 flex items-center justify-center min-h-dvh px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.02, y: -12 }}
            transition={{ 
              duration: 0.35, 
              ease: [0.25, 0.1, 0.25, 1.0],
              opacity: { duration: 0.25 }
            }}
            className="w-full max-w-md"
            style={{
              filter: 'drop-shadow(0 0 24px rgba(250, 204, 21, 0.15))',
            }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
