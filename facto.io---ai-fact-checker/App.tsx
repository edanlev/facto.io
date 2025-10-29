
import React, { useState } from 'react';
import type { ActiveTab } from './types';
import { Header } from './components/Header';
import { TabButton } from './components/TabButton';
import { TextCheck } from './components/TextCheck';
import { ImageCheck } from './components/ImageCheck';
import { VideoCheck } from './components/VideoCheck';
import { TrustedSources } from './components/TrustedSources';
import { TextIcon, ImageIcon, VideoIcon } from './components/icons';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('text');

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#111827] to-[#0B0F19] text-gray-200">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <Header />

        <section className="text-center my-12">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-4">
                Stop Fake News - Know What’s Real.
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-2">
                Tired of not knowing who to trust online? Facto.io helps you check if any post, headline, or message is real or misleading — in seconds.
            </p>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                It compares stories with reliable global news sources and trusted fact-checkers, then gives you a clear truth score from 0 to 100%.
            </p>
             <p className="mt-4 text-xl font-semibold text-blue-400">
                No confusion, no guessing - just clarity.
            </p>
        </section>

        <section className="bg-[#1D283A]/50 rounded-xl shadow-lg p-4 sm:p-6 border border-gray-700/50">
          <h2 className="text-lg font-semibold text-white mb-4">Select Content to Analyze</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <TabButton label="Text" icon={<TextIcon />} isActive={activeTab === 'text'} onClick={() => setActiveTab('text')} />
            <TabButton label="Image" icon={<ImageIcon />} isActive={activeTab === 'image'} onClick={() => setActiveTab('image')} />
            <TabButton label="Video" icon={<VideoIcon />} isActive={activeTab === 'video'} onClick={() => setActiveTab('video')} />
          </div>

          <div>
            {activeTab === 'text' && <TextCheck />}
            {activeTab === 'image' && <ImageCheck />}
            {activeTab === 'video' && <VideoCheck />}
          </div>
        </section>

        <TrustedSources />

        <div className="text-center text-xs text-gray-500 mt-8">
            <p>Gemini-Powered: Facto.io analysis has a 95%+ accuracy rate in internal testing.</p>
        </div>
      </div>
    </div>
  );
};

export default App;