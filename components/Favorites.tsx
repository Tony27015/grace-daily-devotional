import React, { useState, useEffect } from 'react';
import { FavoriteVerse } from '../types';
import { getFavorites, removeFavorite } from '../services/favoritesService';

interface FavoritesProps {
  onClose: () => void;
}

const Favorites: React.FC<FavoritesProps> = ({ onClose }) => {
  const [favorites, setFavorites] = useState<FavoriteVerse[]>([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    const favs = getFavorites();
    // Sort by most recent first
    setFavorites(favs.sort((a, b) => b.timestamp - a.timestamp));
  };

  const handleRemove = (id: string) => {
    removeFavorite(id);
    loadFavorites();
  };

  if (favorites.length === 0) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center mb-6">
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors mr-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-xs font-semibold text-slate-400 tracking-[0.15em] uppercase">
            Meus Favoritos
          </h2>
        </div>

        <div className="text-center py-20">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-sage-light/50 flex items-center justify-center">
            <svg className="w-8 h-8 text-sage-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <p className="text-slate-500 text-sm font-light">
            Você ainda não tem versículos favoritos.
          </p>
          <p className="text-slate-400 text-xs mt-2">
            Toque no coração ao ler a Bíblia para salvar um versículo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center mb-6">
        <button 
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 transition-colors mr-4"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-xs font-semibold text-slate-400 tracking-[0.15em] uppercase">
          Meus Favoritos ({favorites.length})
        </h2>
      </div>

      <div className="space-y-4">
        {favorites.map((favorite) => (
          <div 
            key={favorite.id}
            className="p-5 bg-sage-light/30 rounded-2xl group relative"
          >
            <div className="pr-8">
              <p className="text-xs font-bold uppercase tracking-widest text-sage-green mb-2">
                {favorite.bookName} {favorite.chapter}:{favorite.verse}
              </p>
              <p className="text-slate-700 leading-relaxed font-light text-sm">
                "{favorite.text}"
              </p>
            </div>
            
            <button
              onClick={() => handleRemove(favorite.id)}
              className="absolute top-4 right-4 p-2 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all opacity-0 group-hover:opacity-100"
              title="Remover dos favoritos"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Favorites;
