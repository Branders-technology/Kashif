
import React, { useState } from 'react';
import { SearchResult } from '../types';

interface SearchOverlayProps {
  onClose: () => void;
  onSearch: (query: string) => void;
  isNight: boolean;
  isSearching: boolean;
  aiResponse: string | null;
  results: SearchResult[];
}

const SearchOverlay: React.FC<SearchOverlayProps> = ({ onClose, onSearch, isNight, isSearching, aiResponse, results }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 glass">
      <div className={`w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl flex flex-col border border-white/10 ${isNight ? 'bg-zinc-900' : 'bg-white'}`}>
        <div className="p-6 border-b border-white/10 flex justify-between items-center">
          <h2 className={`text-lg font-black uppercase tracking-tight ${isNight ? 'text-white' : 'text-black'}`}>Smart Search</h2>
          <button onClick={onClose} className="p-2 text-zinc-500 hover:text-red-500 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 max-h-[70vh]">
          <form onSubmit={handleSubmit} className="mb-6">
            <div className="relative">
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about restaurants, traffic, or locations..."
                className={`w-full py-4 pl-12 pr-4 rounded-2xl outline-none border transition-all ${
                  isNight ? 'bg-zinc-800 border-white/10 text-white placeholder-zinc-500 focus:border-blue-500' : 'bg-zinc-50 border-zinc-200 text-black placeholder-zinc-400 focus:border-blue-500'
                }`}
              />
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </form>

          {isSearching && (
            <div className="flex flex-col items-center py-12 gap-4">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className={`text-xs font-bold uppercase tracking-widest ${isNight ? 'text-zinc-500' : 'text-zinc-400'}`}>Kashif is thinking...</p>
            </div>
          )}

          {aiResponse && !isSearching && (
            <div className={`p-4 rounded-2xl mb-6 text-sm leading-relaxed ${isNight ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-50 text-zinc-600'}`}>
              {aiResponse}
            </div>
          )}

          {results.length > 0 && !isSearching && (
            <div className="space-y-3">
              <h3 className={`text-[10px] font-black uppercase tracking-widest mb-2 ${isNight ? 'text-zinc-500' : 'text-zinc-400'}`}>Places Found</h3>
              {results.map((res, idx) => (
                <a 
                  key={idx} 
                  href={res.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`block p-4 rounded-2xl border border-white/5 transition-transform active:scale-95 ${isNight ? 'bg-zinc-800/50 hover:bg-zinc-800' : 'bg-white shadow-sm hover:shadow-md'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`font-bold ${isNight ? 'text-white' : 'text-black'}`}>{res.title}</span>
                    <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                  {res.snippet && <p className="text-xs text-zinc-500 line-clamp-2 italic">"{res.snippet}"</p>}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;
