import React, { useEffect, useRef } from 'react';

// Minimal ambient type for the global Cloudinary player available via CDN
// Minimal typings for Cloudinary Video Player (CDN)
type CloudinaryPlayerOptions = {
  cloud_name: string;
  controls?: boolean;
  muted?: boolean;
  autoplay?: boolean | 'on-scroll';
  loop?: boolean;
  preload?: 'auto' | 'metadata' | 'none';
  playsinline?: boolean;
  fluid?: boolean;
};

type CloudinaryPlayer = {
  source: (
    publicId: string,
    options?: { sourceTypes?: string[]; transformation?: unknown[] }
  ) => void;
  profile?: (name: string) => void;
  play: () => void;
  dispose: () => void;
};

type CloudinaryGlobal = {
  videoPlayer: (
    el: HTMLVideoElement,
    options: CloudinaryPlayerOptions
  ) => CloudinaryPlayer;
};
declare global {
  interface Window {
    cloudinary?: CloudinaryGlobal;
  }
}

export type AuthVideoBackgroundProps = {
  cloudName: string;
  publicId: string;
  profile?: string; // e.g. 'cld-default'
  className?: string;
};

/**
 * Full-bleed background video using Cloudinary Video Player (CDN script in index.html).
 * - Autoplay, loop, muted, no controls
 * - Stretches to cover parent container
 */
const AuthVideoBackground: React.FC<AuthVideoBackgroundProps> = ({
  cloudName,
  publicId,
  profile = 'cld-default',
  className,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerRef = useRef<CloudinaryPlayer | null>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    const initWithPlayer = () => {
      if (!window.cloudinary) return false;
      try {
        const cld = window.cloudinary as CloudinaryGlobal;
        playerRef.current = cld.videoPlayer(videoRef.current!, {
          cloud_name: cloudName,
          controls: false,
          muted: true,
          autoplay: true,
          loop: true,
          preload: 'auto',
          playsinline: true,
          fluid: true,
        });
        playerRef.current.source(publicId, { sourceTypes: ['mp4'], transformation: [] });
        if (profile) playerRef.current.profile?.(profile);
        playerRef.current.play();
        return true;
      } catch {
        return false;
      }
    };

    const initWithHtml5 = () => {
      const v = videoRef.current!;
      v.muted = true;
      v.loop = true;
      v.autoplay = true;
      v.playsInline = true;
      // Construct a direct delivery URL; assumes resource_type=video and mp4 format
      const url = `https://res.cloudinary.com/${cloudName}/video/upload/${publicId}.mp4`;
      v.src = url;
      // Kick off play (may still be subject to autoplay policy if attributes change later)
      v.play().catch(() => undefined);
    };

    const ok = initWithPlayer();
    if (!ok) initWithHtml5();

    return () => {
      try {
        playerRef.current?.dispose?.();
      } catch {
        // ignore
      }
    };
  }, [cloudName, publicId, profile]);

  return (
    <div className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className ?? ''}`}>
      {/* Cloudinary player attaches to this element */}
      <video
        ref={videoRef}
        className="cld-video-player cld-fluid w-full h-full object-cover"
        aria-hidden="true"
      />
      {/* Dark overlay with subtle yellow tint for crypto theme */}
      <div className="absolute inset-0 bg-linear-to-br from-black/80 via-gray-900/85 to-black/80" />
      <div className="absolute inset-0 bg-yellow-500/5" />
    </div>
  );
};

export default AuthVideoBackground;
