import React, { useState } from 'react';
import { searchScripture } from '../services/geminiService';
import { SearchResult } from '../types';

const Search: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    const searchResult = await searchScripture(query);
    setResult(searchResult);
    setLoading(false);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <h2 className="text-xs font-semibold text-slate-400 tracking-[0.15em] uppercase mb-6">
        Pesquisar
      </h2>
      
      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex: paz em tempos difíceis..."
            className="w-full pl-4 pr-12 py-3 border-b-2 border-sage-light focus:border-sage-green focus:ring-0 outline-none text-slate-800 font-light bg-transparent transition-all"
          />
          <button 
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-sage-green hover:scale-110 transition-transform"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>
      </form>

      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-sage-green border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-xs italic">Buscando luz nas escrituras...</p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6">
          <div className="bg-sage-light/30 rounded-2xl p-6 prose prose-slate max-w-none">
            <div className="text-slate-700 leading-relaxed font-serif italic text-lg whitespace-pre-wrap">
              {result.text}
            </div>
          </div>
          
          {/* List website URLs from groundingChunks as required by guidelines */}
          {result.sources && result.sources.length > 0 && (
            <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-500">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Fontes de Pesquisa</h4>
              <ul className="space-y-2">
                {result.sources.map((source, idx) => (
                  <li key={idx}>
                    <a 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-sage-green hover:text-slate-900 transition-colors flex items-center gap-2 group"
                    >
                      <svg className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      <span className="truncate">{source.title || source.uri}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div className="text-center py-20">
          <p className="text-slate-400 text-sm font-light italic">
            Procure por versículos, temas ou orientações espirituais.
          </p>
        </div>
      )}
    </div>
  );
};

export default Search;