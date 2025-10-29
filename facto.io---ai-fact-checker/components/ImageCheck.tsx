
import React, { useState, useCallback } from 'react';
import { startImageChat, sendMessage } from '../services/geminiService';
import type { Chat } from '@google/genai';
import { fileToBase64 } from '../utils/fileUtils';
import type { AnalysisResult } from '../types';
import { Spinner } from './Spinner';
import { ResultCard } from './ResultCard';
import { FollowUpBar } from './FollowUpBar';
import { ImageIcon } from './icons';

export const ImageCheck: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);

  const handleClear = useCallback(() => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setChat(null);
    setIsLoading(false);
  }, []);

  const processFile = useCallback((selectedFile: File) => {
    handleClear();
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  }, [handleClear]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };
  
  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
        if (items[i].type.includes('image')) {
            const blob = items[i].getAsFile();
            if (blob) {
                const pastedFile = new File([blob], `pasted-image.${blob.type.split('/')[1]}`, { type: blob.type });
                processFile(pastedFile);
                e.preventDefault();
                return;
            }
        }
    }
  }, [processFile]);

  const handleContextMenuPaste = useCallback(async (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (isLoading) return;

    try {
      if (!navigator.clipboard?.read) {
        setError("Your browser does not support this feature. Please use Ctrl+V or the upload button.");
        return;
      }
      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        const imageType = item.types.find(type => type.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          const pastedFile = new File([blob], `pasted-image.${blob.type.split('/')[1]}`, { type: blob.type });
          processFile(pastedFile);
          return;
        }
      }
      setError('No image found on the clipboard.');
    } catch (err) {
      if (err instanceof Error && err.name === 'NotAllowedError') {
        setError('Please grant clipboard access to paste the image.');
      } else {
        console.error('Failed to read clipboard:', err);
        setError('Could not paste image. Try Ctrl+V or upload the file.');
      }
    }
  }, [isLoading, processFile]);


  const handleNewAnalysis = useCallback(async () => {
    if (!file) {
      setError('Please select an image file to analyze.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    setChat(null);

    try {
      const base64Image = await fileToBase64(file);
      const { result: apiResult, chat: chatSession } = await startImageChat(base64Image, file.type);
      setResult(apiResult);
      setChat(chatSession);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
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
      <div>
        <label htmlFor="image-upload" className="block text-sm font-medium text-gray-400 mb-2">
          Upload an image to check for context, manipulation, or origin:
        </label>
        <div onPaste={handlePaste} onContextMenu={handleContextMenuPaste} className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md bg-[#2A3B58]/30">
          <div className="space-y-1 text-center">
            <ImageIcon />
            <div className="flex justify-center text-sm text-gray-400">
              <label htmlFor="file-upload" className="relative cursor-pointer bg-transparent rounded-md font-medium text-blue-400 hover:text-blue-500 focus-within:outline-none">
                <span>Upload a file</span>
                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} disabled={isLoading} />
              </label>
              <p className="pl-1">, drag & drop, or paste (Ctrl+V or Right-click)</p>
            </div>
            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
          </div>
        </div>
      </div>
      
      {previewUrl && (
        <div className="flex flex-col items-center">
          <img src={previewUrl} alt="Image preview" className="max-h-60 rounded-lg shadow-lg object-contain" />
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleNewAnalysis}
          disabled={isLoading || !file}
          className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-800 transition-colors"
        >
          {isLoading && !result ? <Spinner /> : 'Analyze Image'}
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