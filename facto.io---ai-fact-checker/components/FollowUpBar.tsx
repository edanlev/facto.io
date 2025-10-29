
import React, { useState } from 'react';
import { Spinner } from './Spinner';

interface FollowUpBarProps {
  onSendMessage: (message: string) => Promise<void>;
  isLoading: boolean;
}

export const FollowUpBar: React.FC<FollowUpBarProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isLoading) return;
    
    const messageToSend = text;
    setText('');
    await onSendMessage(messageToSend);
  };
  
  return (
    <div className="mt-6 border-t border-gray-700 pt-6">
       <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask a follow-up question..."
          className="flex-grow p-3 bg-[#2A3B58]/50 border border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition text-gray-200 placeholder-gray-500"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !text.trim()}
          className="flex-shrink-0 flex items-center justify-center px-5 py-2.5 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-800 transition-colors h-[50px] w-[80px]"
        >
          {isLoading ? <Spinner /> : 'Ask'}
        </button>
      </form>
    </div>
  );
};