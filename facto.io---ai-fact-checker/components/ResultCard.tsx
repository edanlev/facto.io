
import React, { useState, useMemo } from 'react';
import type { AnalysisResult, Claim, NewsEvidence, FactCheck } from '../types';

type Evidence = (NewsEvidence & { type: 'news' }) | (FactCheck & { type: 'fact_check' });

const getVerdictStyles = (score: number) => {
    if (score <= 15) return { color: '#4ade80', label: 'Verified Accurate' }; // green-400
    if (score <= 35) return { color: '#a3e635', label: 'Likely Accurate' }; // lime-400
    if (score <= 65) return { color: '#facc15', label: 'Uncertain / Mixed' }; // yellow-400
    if (score <= 85) return { color: '#fb923c', label: 'Likely False / Misleading' }; // orange-400
    return { color: '#f87171', label: 'Likely Fake' }; // red-400
};


const DiscoveredDisinformation: React.FC<{ claims: Claim[] }> = ({ claims }) => {
    const fakeClaims = useMemo(() => {
        return claims.filter(claim => claim.fake_score > 65);
    }, [claims]);

    if (fakeClaims.length === 0) {
        return null;
    }

    return (
        <div className="bg-red-900/40 p-4 sm:p-6 rounded-lg border border-red-700/50 space-y-3">
            <h2 className="text-xl font-bold text-red-300">Discovered Disinformation</h2>
            <ul className="space-y-2 text-red-200 list-disc list-inside">
                {fakeClaims.map((claim, i) => (
                    <li key={i}>
                        <span className="font-semibold">{claim.claim_text}</span>
                        <p className="text-sm text-red-300/80 pl-2">{claim.rationale[0]}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
};


const ClaimCard: React.FC<{ claim: Claim; onReverify?: (url: string) => void }> = ({ claim, onReverify }) => {
    const { color } = getVerdictStyles(claim.fake_score);

    const allEvidence: Evidence[] = useMemo(() => [
        ...(claim.fact_checks || []).map(fc => ({ ...fc, type: 'fact_check' as const })),
        ...(claim.news_evidence || []).map(ne => ({ ...ne, type: 'news' as const }))
    ], [claim.fact_checks, claim.news_evidence]);
    
    const [isEvidenceVisible, setIsEvidenceVisible] = useState(true);

    return (
        <div className={`bg-gray-800/70 p-4 sm:p-6 rounded-lg border space-y-4 transition-all duration-300 ${claim.fake_score > 65 ? 'border-red-500/50 shadow-lg shadow-red-900/20' : 'border-gray-700'}`}>
            <h3 className="text-lg font-bold text-gray-100">{claim.claim_text}</h3>
            
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                 <div className="w-full sm:w-48 flex-shrink-0">
                    <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                        <div className="text-5xl font-bold" style={{ color }}>
                            {claim.fake_score}%
                        </div>
                        <div className="text-xs text-gray-400 mt-1">Fake Content Likelihood</div>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2.5 mt-3">
                        <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${claim.confidence}%` }}></div>
                    </div>
                    <p className="text-center text-xs text-gray-400 mt-1">Confidence: {claim.confidence}%</p>
                </div>

                <div className="flex-1 min-w-0">
                    <h4 className="text-base font-semibold text-blue-300 mb-2">Rationale</h4>
                    <ul className="space-y-2 text-sm text-gray-300 list-disc list-inside break-words">
                        {claim.rationale.map((point, i) => <li key={i}>{point}</li>)}
                    </ul>
                </div>
            </div>

            {allEvidence.length > 0 && (
                 <div>
                    <button onClick={() => setIsEvidenceVisible(!isEvidenceVisible)} className="text-sm font-semibold text-blue-400 hover:text-blue-300">
                        {isEvidenceVisible ? 'Hide' : 'Show'} Evidence ({allEvidence.length})
                    </button>
                    {isEvidenceVisible && <EvidenceList evidence={allEvidence} onReverify={onReverify} />}
                </div>
            )}
        </div>
    );
};

const EvidenceList: React.FC<{ evidence: Evidence[]; onReverify?: (url: string) => void }> = ({ evidence, onReverify }) => (
    <div className="mt-4 space-y-3">
        {evidence.filter(item => item && item.title && item.url).map((item, index) => (
            <div key={index} className="bg-gray-900/60 p-3 rounded-md border border-gray-700/50 text-sm">
                 <a href={item.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-200 hover:text-blue-400 transition-colors break-words">
                    {item.title}
                </a>

                {item.quote && (
                    <blockquote className="mt-2 pl-3 border-l-4 border-gray-500 text-gray-300 italic">
                        "{item.quote}"
                    </blockquote>
                )}

                <div className="flex items-center justify-between flex-wrap gap-2 mt-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-gray-400">{item.type === 'news' ? item.outlet : item.publisher}</span>
                         {item.cred && (
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.cred === 'High' ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                                {item.cred} Credibility
                            </span>
                        )}
                        {item.type === 'news' && (
                             <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.stance === 'supports' ? 'bg-green-500/20 text-green-300' : item.stance === 'contradicts' ? 'bg-red-500/20 text-red-300' : 'bg-gray-500/20 text-gray-300'}`}>
                                Stance: {item.stance}
                            </span>
                        )}
                    </div>
                    {onReverify && (
                         <button onClick={() => onReverify(item.url)} className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 px-2 py-1 rounded">
                            Re-verify
                        </button>
                    )}
                </div>
            </div>
        ))}
    </div>
);


export const ResultCard: React.FC<{ result: AnalysisResult; onClear: () => void; onReverify?: (url: string) => void }> = ({ result, onClear, onReverify }) => {
    if (result.error) {
        return (
            <div className="mt-6 bg-red-900/50 p-6 rounded-lg border border-red-700">
                <h2 className="text-xl font-bold text-red-300 mb-2">Analysis Incomplete</h2>
                <p className="text-red-200">{result.error}</p>
                 <button onClick={onClear} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    Try Again
                </button>
            </div>
        )
    }

    return (
        <div className="mt-6 bg-gray-900/50 p-4 sm:p-6 rounded-lg border border-gray-700 space-y-6">
             <div>
                <h2 className="text-2xl font-bold text-blue-400 mb-2">Overall Summary</h2>
                <p className="text-gray-300 leading-relaxed">{result.overall_summary}</p>
            </div>
            
            <DiscoveredDisinformation claims={result.claims} />

            {result.claims.length > 0 && (
                 <div>
                    <h2 className="text-2xl font-bold text-blue-400 mb-4">Detailed Claim Analysis</h2>
                    <div className="space-y-6">
                        {result.claims.map((claim, index) => (
                            <ClaimCard key={index} claim={claim} onReverify={onReverify} />
                        ))}
                    </div>
                 </div>
            )}
             <div className="border-t border-gray-700 pt-4 text-center">
                <button onClick={onClear} className="px-5 py-2.5 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors">
                    Check Something Else
                </button>
            </div>
        </div>
    );
};