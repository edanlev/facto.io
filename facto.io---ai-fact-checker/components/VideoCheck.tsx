
import React, { useState, useCallback, useRef } from 'react';
import { startVideoChat, sendMessage } from '../services/geminiService';
import type { Chat } from '@google/genai';
import type { AnalysisResult } from '../types';
import { Spinner } from './Spinner';
import { ResultCard } from './ResultCard';
import { FollowUpBar } from './FollowUpBar';

const MAX_FRAMES = 16;

export const VideoCheck: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleClear = useCallback(() => {
    setFile(null);
    setVideoUrl(null);
    setResult(null);
    setError(null);
    setChat(null);
    setIsLoading(false);
    setProgress(0);
    // Revoke the old object URL to prevent memory leaks
    if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
    }
  }, [videoUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleClear();
      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setVideoUrl(url);
    }
  };

  const extractFrames = (): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      if (!videoRef.current || !canvasRef.current) {
        return reject(new Error("Video or canvas element not ready."));
      }
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return reject(new Error("Canvas context is not available."));
      
      const frames: string[] = [];
      let currentTime = 0;
      const duration = video.duration;
      const interval = Math.max(duration / MAX_FRAMES, 0.5);

      video.muted = true;
      video.currentTime = 0;

      const captureFrame = () => {
        if (currentTime > duration || frames.length >= MAX_FRAMES) {
          video.pause();
          resolve(frames);
          return;
        }
        video.currentTime = currentTime;
      };

      video.onseeked = () => {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          frames.push(dataUrl.split(',')[1]);
          setProgress(Math.round((frames.length / MAX_FRAMES) * 100));
          currentTime += interval;
          setTimeout(captureFrame, 100);
      };

      video.onloadeddata = () => {
          captureFrame();
      };
      
      video.onerror = () => {
        reject(new Error("Failed to load video. The file may be in an unsupported format."));
      }

      if (video.readyState >= 2) { // HAVE_CURRENT_DATA
          video.onloadeddata(new Event('loadeddata'));
      }
    });
  };

  const handleNewAnalysis = useCallback(async () => {
    if (!file || !videoRef.current) {
      setError('Please select a video file to analyze.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    setChat(null);

    try {
      const frames = await extractFrames();
      if(frames.length === 0){
          throw new Error("Could not extract any frames from the video. Please try a different file.");
      }
      const { result: apiResult, chat: chatSession } = await startVideoChat(frames);
      setResult(apiResult);
      setChat(chatSession);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
      setProgress(0);
    }
  }, [file]);

  const handleFollowUp = useCallback(async (message: string) => {
    if (!chat) return;
    setIsLoading(true);
    setError(null);
    try {
      const apiResult = await sendMessage(chat, message);
      setResult(apiResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [chat]);

  return (
    <div className="flex flex-col space-y-4">
      {/* Muted and hidden video element for frame extraction */}
      <video ref={videoRef} src={videoUrl || ''} className="hidden" muted playsInline onLoadedData={() => {
        if (videoRef.current) videoRef.current.currentTime = 0.1;
      }}/>
      <canvas ref={canvasRef} className="hidden" />

      <div>
        <label htmlFor="video-upload" className="block text-sm font-medium text-gray-400 mb-2">
          Upload a video to analyze its content for misinformation:
        </label>
        <input
          id="video-upload"
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600/20 file:text-blue-300 hover:file:bg-blue-600/40 disabled:opacity-50"
          disabled={isLoading}
        />
      </div>

      {videoUrl && (
        <div className="flex flex-col items-center">
          <video controls src={videoUrl} className="max-h-60 rounded-lg shadow-lg object-contain" />
        </div>
      )}

      {isLoading && progress > 0 && progress < 100 && (
        <div className="w-full bg-gray-700 rounded-full h-2.5">
          <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
          <p className="text-center text-sm mt-1 text-gray-400">Extracting frames... {progress}%</p>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleNewAnalysis}
          disabled={isLoading || !file}
          className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-800 transition-colors"
        >
          {isLoading && !result ? (
            <>
              <Spinner />
              <span className="ml-2">{progress === 100 ? 'Analyzing...' : 'Processing...'}</span>
            </>
          ) : 'Analyze Video'}
        </button>
      </div>

      {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-md">{error}</div>}
      
      {result && !error && (
        <>
            <ResultCard result={result} onClear={handleClear} />
            <FollowUpBar onSendMessage={handleFollowUp} isLoading={isLoading && !!result} />
        </>
      )}
    </div>
  );
};