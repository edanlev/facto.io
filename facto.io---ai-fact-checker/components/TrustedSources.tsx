
import React from 'react';

const trustedSources = [
  "Associated Press (AP)",
  "Reuters",
  "BBC News",
  "NPR (National Public Radio)",
  "PBS NewsHour",
  "The Wall Street Journal (WSJ)",
  "The Economist",
  "Agence France-Presse (AFP)",
];

export const TrustedSources: React.FC = () => {
  return (
    <div className="bg-[#1D283A]/30 rounded-xl mt-8 p-4 sm:p-6 border border-gray-700/50">
      <h2 className="text-xl font-bold text-center text-blue-400 mb-2">
        Grounded in the World's Most Credible Sources
      </h2>
      <p className="text-center text-gray-400 mb-6 text-sm max-w-3xl mx-auto">
        To ensure the highest accuracy, Facto.io's analysis is strictly limited to this curated list of the world's most reputable and politically neutral news organizations. We cross-reference information exclusively with these sources to provide a fact-check grounded in evidence, not opinion.
      </p>
      
      <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {trustedSources.map((source) => (
              <div key={source} className="bg-[#2A3B58]/50 p-3 rounded-lg hover:bg-[#354a70]/70 transition-colors text-center">
                <p className="text-gray-300 font-medium text-sm">{source}</p>
              </div>
            ))}
          </div>
      </div>
    </div>
  );
};