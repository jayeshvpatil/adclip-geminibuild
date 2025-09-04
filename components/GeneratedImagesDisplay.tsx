import React from 'react';
import type { AspectRatio } from '../types';

interface GeneratedImagesDisplayProps {
  images: string[];
  selectedImage: string | null;
  onSelectImage: (image: string) => void;
  aspectRatio: AspectRatio;
}

const GeneratedImagesDisplay: React.FC<GeneratedImagesDisplayProps> = ({ images, selectedImage, onSelectImage, aspectRatio }) => {
  const getAspectRatioClass = () => {
    switch (aspectRatio) {
      case '16:9':
        return 'aspect-video';
      case '9:16':
        return 'aspect-[9/16]';
      case '1:1':
      default:
        return 'aspect-square';
    }
  };
  
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {images.map((image, index) => (
        <div
          key={index}
          onClick={() => onSelectImage(image)}
          className={`cursor-pointer rounded-lg overflow-hidden transition-all duration-300 transform hover:scale-105 ${getAspectRatioClass()} ${
            selectedImage === image ? 'ring-4 ring-purple-500' : 'ring-2 ring-gray-700 hover:ring-purple-400'
          }`}
        >
          <img src={image} alt={`Generated scene ${index + 1}`} className="w-full h-full object-cover" />
        </div>
      ))}
    </div>
  );
};

export default GeneratedImagesDisplay;