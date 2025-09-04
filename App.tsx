
import React, { useState, useCallback, useEffect } from 'react';
import { generateImages, generateVideo } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import GeneratedImagesDisplay from './components/GeneratedImagesDisplay';
import VideoPlayer from './components/VideoPlayer';
import Loader from './components/Loader';
import PromptSelector from './components/PromptSelector';
import { fileToBase64 } from './utils/fileUtils';
import type { ImageFile, AspectRatio } from './types';
import { ASPECT_RATIOS } from './types';

const DEFAULT_VIDEO_PROMPTS = [
  'Dynamic & Exciting: A cinematic shot of the product, with motion blur and quick cuts.',
  'Elegant & Luxurious: A slow-panning shot focusing on the product\'s details, against a soft-focus background.',
  'Futuristic & High-Tech: A presentation with neon glows, digital effects, and a sleek, modern feel.',
  'Playful & Fun: A stop-motion animation that brings the product to life, with an upbeat vibe.',
  'Minimalist & Clean: The product rotates slowly on a seamless white background, emphasizing its design.',
];

const DEFAULT_TEXT_STYLES = [
  'Bold & Punchy',
  'Elegant Script',
  'Neon Glow',
  'Minimalist Clean',
  'Cinematic Blockbuster',
];

const VEO_MODELS = ['veo-2.0-generate-001'];

const getPromptValue = (prompt: string) => {
  return prompt.includes(': ') ? prompt.split(': ')[1].trim() : prompt;
}

const App: React.FC = () => {
  const [baseImage, setBaseImage] = useState<ImageFile | null>(null);
  const [imagePrompt, setImagePrompt] = useState<string>('A professional product shot of the image, on a clean, minimalist background, with soft lighting.');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [videoPrompt, setVideoPrompt] = useState<string>(getPromptValue(DEFAULT_VIDEO_PROMPTS[0]));
  const [videoText, setVideoText] = useState<string>('Your Product');
  const [videoTextStyle, setVideoTextStyle] = useState<string>(DEFAULT_TEXT_STYLES[0]);
  const [veoModel, setVeoModel] = useState<string>(VEO_MODELS[0]);
  
  const [isGeneratingImages, setIsGeneratingImages] = useState<boolean>(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState<boolean>(false);
  
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoLoadingMessage, setVideoLoadingMessage] = useState<string>('');
  
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  const handleImageUpload = async (file: File) => {
    try {
      const { base64, mimeType } = await fileToBase64(file);
      setBaseImage({ base64, mimeType, url: URL.createObjectURL(file) });
      setGeneratedImages([]);
      setSelectedImage(null);
      setVideoUrl(null);
      setError(null);
    } catch (err) {
      setError('Failed to read the image file. Please try another one.');
    }
  };

  const handleGenerateImages = useCallback(async () => {
    if (!baseImage || !imagePrompt) {
      setError('Please upload an image and provide a prompt.');
      return;
    }
    setIsGeneratingImages(true);
    setError(null);
    setGeneratedImages([]);
    setSelectedImage(null);
    setVideoUrl(null);

    try {
      const fullImagePrompt = `${imagePrompt}. The image must have a ${aspectRatio} aspect ratio.`;
      const images = await generateImages(baseImage, fullImagePrompt);
      setGeneratedImages(images.map(img => `data:${baseImage.mimeType};base64,${img}`));
    } catch (err) {
      console.error(err);
      setError('Failed to generate images. Please check your prompt or try again later.');
    } finally {
      setIsGeneratingImages(false);
    }
  }, [baseImage, imagePrompt, aspectRatio]);

  const handleSelectImage = (imageUrl: string) => {
      if (!baseImage) return;
      const base64 = imageUrl.split(',')[1];
      setSelectedImage({ base64, mimeType: baseImage.mimeType, url: imageUrl });
  };
  
  const handleGenerateVideo = useCallback(async () => {
    if (!selectedImage || !videoPrompt) {
      setError('Please select a generated image and provide a video prompt.');
      return;
    }
    setIsGeneratingVideo(true);
    setError(null);
    setVideoUrl(null);

    try {
      let fullVideoPrompt = `An 8 second video ad clip displaying the product. ${videoPrompt}`;
      if (videoText.trim() !== '') {
        fullVideoPrompt += `. The video should include the text '${videoText.trim()}' displayed in a ${videoTextStyle} style.`;
      }
      const url = await generateVideo(selectedImage, fullVideoPrompt, setVideoLoadingMessage, veoModel);
      setVideoUrl(url);
    // Fix: Added opening brace for the catch block
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate the video: ${errorMessage}. This can take a few minutes, please try again.`);
    } finally {
      setIsGeneratingVideo(false);
      setVideoLoadingMessage('');
    }
  }, [selectedImage, videoPrompt, videoText, videoTextStyle, veoModel]);

  const getAspectRatioLabel = (ratio: AspectRatio) => {
    switch (ratio) {
      case '1:1': return 'Square';
      case '16:9': return 'Widescreen';
      case '9:16': return 'Vertical';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600">
            AdClip Studio
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Generate stunning product visuals and video ads with Gemini.
          </p>
        </header>

        {error && (
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Step 1 & 2: Image Generation */}
          <div className="space-y-6 bg-gray-800/50 p-6 rounded-2xl border border-gray-700">
            <h2 className="text-2xl font-bold text-purple-300 flex items-center">
              <span className="bg-purple-500 text-white rounded-full h-8 w-8 flex items-center justify-center mr-3 font-bold">1</span>
              Generate Product Images
            </h2>
            <ImageUploader onImageUpload={handleImageUpload} imagePreviewUrl={baseImage?.url ?? null} />
            
            {baseImage && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="image-prompt" className="block text-sm font-medium text-gray-300">1. Describe the desired scene:</label>
                  <textarea
                    id="image-prompt"
                    rows={3}
                    className="mt-1 w-full bg-gray-900 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="e.g., on a marble countertop next to a plant"
                  />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300">2. Select Aspect Ratio:</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {ASPECT_RATIOS.map((ratio) => (
                        <button
                          key={ratio}
                          onClick={() => setAspectRatio(ratio)}
                          className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ${
                            aspectRatio === ratio
                              ? 'bg-purple-600 text-white font-semibold'
                              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          }`}
                        >
                          {getAspectRatioLabel(ratio)} ({ratio})
                        </button>
                      ))}
                    </div>
                </div>

                <button
                  onClick={handleGenerateImages}
                  disabled={isGeneratingImages || isGeneratingVideo}
                  className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
                >
                  {isGeneratingImages ? 'Generating...' : 'Generate Images'}
                </button>
              </div>
            )}

            {isGeneratingImages && <Loader message="Generating images with Nano Banana..." />}
            
            {generatedImages.length > 0 && (
              <div>
                 <h3 className="text-lg font-semibold text-gray-300 mb-2">Select an image for your video:</h3>
                <GeneratedImagesDisplay
                  images={generatedImages}
                  selectedImage={selectedImage?.url ?? null}
                  onSelectImage={handleSelectImage}
                  aspectRatio={aspectRatio}
                />
              </div>
            )}
          </div>

          {/* Step 3: Video Generation */}
          <div className={`space-y-6 bg-gray-800/50 p-6 rounded-2xl border border-gray-700 ${!selectedImage ? 'opacity-50' : ''}`}>
            <h2 className="text-2xl font-bold text-indigo-300 flex items-center">
              <span className="bg-indigo-500 text-white rounded-full h-8 w-8 flex items-center justify-center mr-3 font-bold">2</span>
              Create Video Ad
            </h2>
            
            {!selectedImage && (
              <div className="flex items-center justify-center h-full text-gray-500 text-center">
                <p>Please generate and select an image first to enable video creation.</p>
              </div>
            )}

            {selectedImage && (
              <div className="space-y-6">
                <PromptSelector
                  label="1. Describe the video style (or select a preset):"
                  prompts={DEFAULT_VIDEO_PROMPTS}
                  selectedPrompt={videoPrompt}
                  onPromptChange={setVideoPrompt}
                  placeholder="e.g., a fast-paced, energetic commercial"
                />

                <div className="space-y-4 rounded-lg border border-gray-700 p-4 bg-gray-900/50">
                   <h3 className="text-md font-semibold text-gray-300">2. Add Text Overlay (Optional)</h3>
                   <div className="space-y-2">
                     <label htmlFor="video-text" className="block text-sm font-medium text-gray-400">Text to display:</label>
                     <input
                        id="video-text"
                        type="text"
                        value={videoText}
                        onChange={(e) => setVideoText(e.target.value)}
                        placeholder="e.g., Summer Sale!"
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="block text-sm font-medium text-gray-400">Text style:</label>
                     <div className="flex flex-wrap gap-2">
                        {DEFAULT_TEXT_STYLES.map((style, index) => (
                          <button
                            key={index}
                            onClick={() => setVideoTextStyle(style)}
                            className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 ${
                              videoTextStyle === style
                                ? 'bg-indigo-500 text-white font-semibold'
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                          >
                            {style}
                          </button>
                        ))}
                     </div>
                   </div>
                </div>

                 <div className="space-y-2">
                    <label htmlFor="veo-model" className="block text-sm font-medium text-gray-300">3. Select Veo Model:</label>
                    <select
                      id="veo-model"
                      value={veoModel}
                      onChange={(e) => setVeoModel(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    >
                      {VEO_MODELS.map(model => (
                        <option key={model} value={model}>{model}</option>
                      ))}
                    </select>
                </div>
                
                <button
                  onClick={handleGenerateVideo}
                  disabled={isGeneratingVideo || isGeneratingImages}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
                >
                  {isGeneratingVideo ? 'Generating Video...' : 'Generate 8-Sec Video Ad'}
                </button>
              </div>
            )}

            {isGeneratingVideo && <Loader message={videoLoadingMessage || 'Initializing video generation with Veo...'} />}
            
            {videoUrl && <VideoPlayer videoUrl={videoUrl} />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
