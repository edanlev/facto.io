
import React, { useState, useCallback, useRef } from 'react';
import { startTextChat, startUrlChat, sendMessage } from '../services/geminiService';
import type { Chat } from '@google/genai';
import type { AnalysisResult } from '../types';
import { Spinner } from './Spinner';
import { ResultCard } from './ResultCard';
import { FollowUpBar } from './FollowUpBar';
import { SparklesIcon } from './icons';

export const TextCheck: React.FC = () => {
  const [inputType, setInputType] = useState<'text' | 'url'>('text');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [isThinkingMode, setIsThinkingMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const componentRef = useRef<HTMLDivElement>(null);

  const handleClear = useCallback(() => {
      setText('');
      setUrl('');
      setResult(null);
      setError(null);
      setChat(null);
      setIsLoading(false);
  }, []);

  const handleNewAnalysis = useCallback(async () => {
    if (inputType === 'text' && !text.trim()) {
      setError('Please enter some text to analyze.');
      return;
    }
    if (inputType === 'url' && !url.trim()) {
      setError('Please enter a URL to analyze.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    setChat(null);

    try {
      const { result: apiResult, chat: chatSession } = inputType === 'url' 
        ? await startUrlChat(url)
        : await startTextChat(text, isThinkingMode);

      setResult(apiResult);
      setChat(chatSession);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [text, url, inputType, isThinkingMode]);
  
  const handleReverifySource = useCallback((sourceUrl: string) => {
    setInputType('url');
    setUrl(sourceUrl);
    setResult(null); // Clear previous results
    setChat(null);
    if (componentRef.current) {
        componentRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    // Automatically trigger analysis for the reverified URL
    (async () => {
        setIsLoading(true);
        setError(null);
        try {
            const { result: apiResult, chat: chatSession } = await startUrlChat(sourceUrl);
            setResult(apiResult);
            setChat(chatSession);
        } catch(e) {
            setError(e instanceof Error ? e.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    })();
  }, []);

  const handleFollowUp = useCallback(async (message: string) => {
    if (!chat) return;

    setIsLoading(true);
    setError(null);
    try {
      const apiResult = await sendMessage(chat, message);
      // Append new summary/claims to existing ones for conversation history?
      // For now, we replace the result to keep UI simple.
      setResult(apiResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [chat]);


  const isAnalyzeDisabled = isLoading || (inputType === 'text' ? !text.trim() : !url.trim());

  return (
    <div ref={componentRef} className="flex flex-col space-y-4">
      <div className="flex bg-[#2A3B58]/50 rounded-lg p-1">
        <button 
          onClick={() => setInputType('text')}
          className={`w-1/2 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${inputType === 'text' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-[#354a70]/70'}`}
        >
          Paste Text
        </button>
        <button 
          onClick={() => setInputType('url')}
          className={`w-1/2 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${inputType === 'url' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-[#354a70]/70'}`}
        >
          Analyze URL
        </button>
      </div>

      <div>
        {inputType === 'text' ? (
           <>
            <label htmlFor="text-input" className="block text-sm font-medium text-gray-400 mb-2">
              Enter text from an article, message, or social media post:
            </label>
            <textarea
              id="text-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask me about any news story and I’ll check AP, Reuters, BBC, etc. for you."
              rows={8}
              className="w-full p-3 bg-[#2A3B58]/50 border border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition text-gray-200 placeholder-gray-500"
              disabled={isLoading}
            />
          </>
        ) : (
          <>
            <label htmlFor="url-input" className="block text-sm font-medium text-gray-400 mb-2">
              Enter the URL of a news article or web page:
            </label>
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/news-article"
              className="w-full p-3 bg-[#2A3B58]/50 border border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition text-gray-200 placeholder-gray-500"
              disabled={isLoading}
            />
          </>
        )}
      </div>
      
      <div className="flex items-center justify-between flex-wrap gap-4">
         <label htmlFor="thinking-mode-toggle" className={`flex items-center select-none ${inputType === 'url' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
            <div className="relative">
                <input
                type="checkbox"
                id="thinking-mode-toggle"
                className="sr-only peer"
                checked={isThinkingMode}
                onChange={() => setIsThinkingMode(!isThinkingMode)}
                disabled={isLoading || inputType === 'url'}
                />
                <div className="block w-14 h-8 rounded-full bg-gray-600 peer-checked:bg-blue-600 transition"></div>
                <div className="dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform peer-checked:translate-x-6"></div>
            </div>
            <div className="ml-3 text-gray-300 font-medium flex items-center">
                <SparklesIcon className="mr-2 text-purple-400"/>
                <div>
                    <p>Deep Analysis Mode</p>
                    <p className="text-xs text-gray-500">Slower, more thorough</p>
                </div>
            </div>
        </label>

        <button
            onClick={handleNewAnalysis}
            disabled={isAnalyzeDisabled}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-800 transition-colors"
        >
            {isLoading && !result ? <Spinner /> : 'Analyze'}
        </button>
      </div>

      {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-md">{error}</div>}
      
      {result && !error && (
        <>
            <ResultCard result={result} onClear={handleClear} onReverify={handleReverifySource} />
            <FollowUpBar onSendMessage={handleFollowUp} isLoading={isLoading && !!result} />
        </>
      )}
    </div>
  );
};