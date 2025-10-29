
import React from 'react';

interface TabButtonProps {
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}

export const TabButton: React.FC<TabButtonProps> = ({ label, icon, isActive, onClick }) => {
  const baseClasses = "w-full flex items-center justify-center p-3 rounded-lg font-semibold text-sm sm:text-base transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500";
  const activeClasses = "bg-blue-600 text-white shadow-lg";
  const inactiveClasses = "bg-[#2A3B58]/50 text-gray-300 hover:bg-[#354a70]/70 hover:text-white";

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
    >
      <span className="mr-2">{icon}</span>
      {label}
    </button>
  );
};