
import React from 'react';

interface VideoPlayerProps {
  videoUrl: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl }) => {
  return (
    <div className="mt-4">
      <h3 className="text-lg font-semibold text-gray-300 mb-2">Your Video Ad is Ready!</h3>
      <video
        key={videoUrl}
        controls
        autoPlay
        loop
        muted
        className="w-full rounded-lg border-2 border-indigo-500"
      >
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default VideoPlayer;
