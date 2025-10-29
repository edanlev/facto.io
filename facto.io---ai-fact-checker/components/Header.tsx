
import React from 'react';
import { FactoLogoIcon } from './icons';

export const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-center">
      <div className="flex items-center gap-3">
        <FactoLogoIcon className="w-10 h-10" />
        <h1 className="text-3xl font-bold text-white">
          Facto<span className="text-blue-400">.io</span>
        </h1>
      </div>
    </header>
  );
};