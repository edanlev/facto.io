
import React from 'react';

export const FactoLogoIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="url(#grad1)" stroke="#4A90E2" strokeWidth="1.5"/>
    <path d="M16.5 9.5L9.5 16.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    <path d="M16.5 16.5L9.5 9.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    <defs>
      <linearGradient id="grad1" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#3B82F6"/>
        <stop offset="1" stopColor="#8B5CF6"/>
      </linearGradient>
    </defs>
  </svg>
);

export const TextIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 6.1H3" />
    <path d="M21 12.1H3" />
    <path d="M15.1 18.1H3" />
  </svg>
);

export const ImageIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

export const VideoIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 8-6 4 6 4V8Z" />
    <rect x="2" y="6" width="14" height="12" rx="2" ry="2" />
  </svg>
);

export const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5V5" />
        <path d="M12 4.5A2.5 2.5 0 0 0 14.5 2" />
        <path d="M14.5 8h1A2.5 2.5 0 0 1 18 5.5V5" />
        <path d="M18 5.5A2.5 2.5 0 0 0 15.5 8h-1" />
        <path d="m19 9 1.5 1.5" />
        <path d="M20.5 10.5 19 12" />
        <path d="m22 14-1.5 1.5" />
        <path d="M20.5 15.5 22 17" />
        <path d="M14.5 16h-1A2.5 2.5 0 0 0 11 18.5V19" />
        <path d="M11 18.5A2.5 2.5 0 0 1 13.5 16h1" />
        <path d="M9.5 22A2.5 2.5 0 0 0 12 19.5V19" />
        <path d="M12 19.5A2.5 2.5 0 0 1 9.5 22" />
        <path d="M8 15.5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z" />
        <path d="M4.5 12H4" />
        <path d="M5 11.5V12" />
        <path d="M3 5l1.5 1.5" />
        <path d="M4.5 6.5 3 8" />
    </svg>
);