import React from 'react';

interface VideoClickHandlerProps {
  children: React.ReactNode;
  videoRef: React.RefObject<HTMLVideoElement>;
}

export default function VideoClickHandler({ children, videoRef }: VideoClickHandlerProps) {
  const handleClick = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(console.error);
      } else {
        videoRef.current.pause();
      }
    }
  };

  return (
    <div onClick={handleClick} className="cursor-pointer">
      {children}
    </div>
  );
}