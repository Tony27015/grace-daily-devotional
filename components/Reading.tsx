import React, { useState, useEffect } from 'react';
import { BibleBook, BibleChapter, BibleVerse } from '../types';
import { 
  fetchBibleData, 
  getChapter, 
  saveReadingProgress, 
  getReadingProgress,
  getNextChapter,
  getPreviousChapter
} from '../services/bibleService';
import { isFavorite, toggleFavorite } from '../services/favoritesService';
import { hasNote, addNote, getNoteByReference, updateNote, deleteNote } from '../services/notesService';

type ViewState = 'plans' | 'books' | 'chapters' | 'reading';

const Reading: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>('plans');
  const [books, setBooks] = useState<BibleBook[]>([]);
  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null);
  const [currentChapter, setCurrentChapter] = useState<BibleChapter | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedChapterNumber, setSelectedChapterNumber] = useState<number>(1);
  const [favoritedVerses, setFavoritedVerses] = useState<Set<string>>(new Set());
  const [versesWithNotes, setVersesWithNotes] = useState<Set<string>>(new Set());
  
  // Note modal state
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedVerseForNote, setSelectedVerseForNote] = useState<BibleVerse | null>(null);
  const [noteText, setNoteText] = useState('');
  const [existingNoteId, setExistingNoteId] = useState<string | null>(null);

  useEffect(() => {
    loadBooks();
    restoreProgress();
  }, []);

  useEffect(() => {
    // Check which verses are favorited/have notes when chapter changes
    if (currentChapter) {
      checkFavoritedVerses();
      checkVersesWithNotes();
    }
  }, [currentChapter]);

  const loadBooks = async () => {
    const bibleBooks = await fetchBibleData();
    setBooks(bibleBooks);
  };

  const restoreProgress = async () => {
    const progress = getReadingProgress();
    if (progress) {
      const bible = await fetchBibleData();
      const book = bible.find(b => b.abbrev === progress.bookAbbrev);
      if (book) {
        setSelectedBook(book);
        setSelectedChapterNumber(progress.chapter);
      }
    }
  };

  const checkFavoritedVerses = () => {
    if (!currentChapter) return;
    
    const favorited = new Set<string>();
    currentChapter.verses.forEach(verse => {
      if (isFavorite(currentChapter.bookAbbrev, currentChapter.chapterNumber, verse.number)) {
        favorited.add(`${verse.number}`);
      }
    });
    setFavoritedVerses(favorited);
  };

  const checkVersesWithNotes = () => {
    if (!currentChapter) return;
    
    const withNotes = new Set<string>();
    currentChapter.verses.forEach(verse => {
      if (hasNote(currentChapter.bookAbbrev, currentChapter.chapterNumber, verse.number)) {
        withNotes.add(`${verse.number}`);
      }
    });
    setVersesWithNotes(withNotes);
  };

  const handleBookSelect = (book: BibleBook) => {
    setSelectedBook(book);
    setViewState('chapters');
  };

  const handleChapterSelect = async (chapterNumber: number) => {
    if (!selectedBook) return;
    
    setLoading(true);
    setSelectedChapterNumber(chapterNumber);
    const chapter = await getChapter(selectedBook.abbrev, chapterNumber);
    
    if (chapter) {
      setCurrentChapter(chapter);
      saveReadingProgress({
        bookAbbrev: selectedBook.abbrev,
        bookName: selectedBook.name,
        chapter: chapterNumber,
        timestamp: Date.now()
      });
      setViewState('reading');
    }
    setLoading(false);
  };

  const handleNextChapter = async () => {
    if (!currentChapter) return;
    
    const next = await getNextChapter(currentChapter.bookAbbrev, currentChapter.chapterNumber);
    if (next) {
      const book = books.find(b => b.abbrev === next.abbrev);
      if (book) {
        setSelectedBook(book);
        handleChapterSelect(next.chapter);
      }
    }
  };

  const handlePreviousChapter = async () => {
    if (!currentChapter) return;
    
    const prev = await getPreviousChapter(currentChapter.bookAbbrev, currentChapter.chapterNumber);
    if (prev) {
      const book = books.find(b => b.abbrev === prev.abbrev);
      if (book) {
        setSelectedBook(book);
        handleChapterSelect(prev.chapter);
      }
    }
  };

  const handleToggleFavorite = (verse: BibleVerse) => {
    if (!currentChapter) return;
    
    const verseKey = `${verse.number}`;
    const isNowFavorite = toggleFavorite({
      bookAbbrev: currentChapter.bookAbbrev,
      bookName: currentChapter.bookName,
      chapter: currentChapter.chapterNumber,
      verse: verse.number,
      text: verse.text
    });
    
    setFavoritedVerses(prev => {
      const next = new Set(prev);
      if (isNowFavorite) {
        next.add(verseKey);
      } else {
        next.delete(verseKey);
      }
      return next;
    });
  };

  // Note modal functions
  const openNoteModal = (verse: BibleVerse) => {
    if (!currentChapter) return;
    
    setSelectedVerseForNote(verse);
    
    // Check if there's an existing note
    const existing = getNoteByReference(
      currentChapter.bookAbbrev, 
      currentChapter.chapterNumber, 
      verse.number
    );
    
    if (existing) {
      setNoteText(existing.note);
      setExistingNoteId(existing.id);
    } else {
      setNoteText('');
      setExistingNoteId(null);
    }
    
    setShowNoteModal(true);
  };

  const closeNoteModal = () => {
    setShowNoteModal(false);
    setSelectedVerseForNote(null);
    setNoteText('');
    setExistingNoteId(null);
  };

  const saveNote = () => {
    if (!currentChapter || !selectedVerseForNote) return;
    
    if (noteText.trim()) {
      if (existingNoteId) {
        updateNote(existingNoteId, noteText.trim());
      } else {
        addNote(
          currentChapter.bookAbbrev,
          currentChapter.bookName,
          currentChapter.chapterNumber,
          selectedVerseForNote.number,
          noteText.trim()
        );
      }
      checkVersesWithNotes();
    }
    
    closeNoteModal();
  };

  const deleteCurrentNote = () => {
    if (existingNoteId) {
      deleteNote(existingNoteId);
      checkVersesWithNotes();
    }
    closeNoteModal();
  };

  const renderPlans = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <h2 className="text-xs font-semibold text-slate-400 tracking-[0.15em] uppercase mb-6">
        Planos de Leitura
      </h2>
      
      <div className="space-y-6">
        <div className="p-6 bg-sage-light/50 rounded-3xl">
          <h3 className="font-serif text-2xl text-slate-900 mb-2">Novo Testamento</h3>
          <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">Leia a vida de Jesus e dos apóstolos</p>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                const mateus = books.find(b => b.abbrev === 'mt');
                if (mateus) handleBookSelect(mateus);
              }}
              className="bg-slate-900 text-white px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-slate-800 transition-colors"
            >
              Começar
            </button>
          </div>
        </div>

        <div className="p-6 bg-sage-light/30 rounded-3xl">
          <h3 className="font-serif text-2xl text-slate-900 mb-2">Velho Testamento</h3>
          <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">Desde a criação até os profetas</p>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                const genesis = books.find(b => b.abbrev === 'gn');
                if (genesis) handleBookSelect(genesis);
              }}
              className="bg-slate-900 text-white px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-slate-800 transition-colors"
            >
              Começar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div 
            onClick={() => setViewState('books')}
            className="p-5 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group"
          >
            <p className="text-[10px] font-bold uppercase text-sage-green mb-1 group-hover:text-sage-green">Bíblia</p>
            <h4 className="font-serif text-lg">Todos os Livros</h4>
            <p className="text-xs text-slate-400 mt-1">{books.length} livros</p>
          </div>
          <div 
            onClick={() => {
              const progress = getReadingProgress();
              if (progress && books.length > 0) {
                const book = books.find(b => b.abbrev === progress.bookAbbrev);
                if (book) {
                  handleChapterSelect(progress.chapter);
                }
              } else {
                setViewState('books');
              }
            }}
            className="p-5 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group"
          >
            <p className="text-[10px] font-bold uppercase text-sage-green mb-1">Continuar</p>
            <h4 className="font-serif text-lg">Onde Parei</h4>
            <p className="text-xs text-slate-400 mt-1">Retomar leitura</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderBooks = () => {
    const oldTestament = books.slice(0, 39);
    const newTestament = books.slice(39);

    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center mb-6">
          <button 
            onClick={() => setViewState('plans')}
            className="text-slate-400 hover:text-slate-600 transition-colors mr-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-xs font-semibold text-slate-400 tracking-[0.15em] uppercase">
            Selecionar Livro
          </h2>
        </div>

        <div className="mb-8">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-sage-green mb-3">
            Velho Testamento
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {oldTestament.map((book) => (
              <button
                key={book.abbrev}
                onClick={() => handleBookSelect(book)}
                className="p-3 bg-slate-50 hover:bg-sage-light/50 rounded-xl text-left transition-colors"
              >
                <span className="text-xs font-medium text-slate-700 block truncate">{book.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-sage-green mb-3">
            Novo Testamento
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {newTestament.map((book) => (
              <button
                key={book.abbrev}
                onClick={() => handleBookSelect(book)}
                className="p-3 bg-slate-50 hover:bg-sage-light/50 rounded-xl text-left transition-colors"
              >
                <span className="text-xs font-medium text-slate-700 block truncate">{book.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderChapters = () => {
    if (!selectedBook) return null;
    
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center mb-6">
          <button 
            onClick={() => setViewState('books')}
            className="text-slate-400 hover:text-slate-600 transition-colors mr-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-xs font-semibold text-slate-400 tracking-[0.15em] uppercase">
            {selectedBook.name}
          </h2>
        </div>

        <h3 className="text-[10px] font-bold uppercase tracking-widest text-sage-green mb-3">
          Selecionar Capítulo
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {selectedBook.chapters.map((_, index) => (
            <button
              key={index}
              onClick={() => handleChapterSelect(index + 1)}
              className="aspect-square bg-slate-50 hover:bg-sage-light/50 rounded-xl flex items-center justify-center transition-colors"
            >
              <span className="text-sm font-medium text-slate-700">{index + 1}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderReading = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-sage-green border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-xs italic">Carregando a Palavra...</p>
        </div>
      );
    }

    if (!currentChapter) return null;

    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center mb-6">
          <button 
            onClick={() => setViewState('chapters')}
            className="text-slate-400 hover:text-slate-600 transition-colors mr-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="text-xs font-semibold text-slate-400 tracking-[0.15em] uppercase">
              {currentChapter.bookName}
            </h2>
            <p className="text-lg font-serif text-slate-900">Capítulo {currentChapter.chapterNumber}</p>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          {currentChapter.verses.map((verse) => (
            <div 
              key={verse.number} 
              className="flex gap-3 group p-3 -mx-3 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <span className="text-[10px] font-bold text-sage-green mt-1 min-w-[20px]">
                {verse.number}
              </span>
              <p className="text-slate-700 leading-relaxed font-light flex-1">
                {verse.text}
              </p>
              <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {/* Favorite button */}
                <button
                  onClick={() => handleToggleFavorite(verse)}
                  className={`p-2 rounded-full transition-all ${
                    favoritedVerses.has(`${verse.number}`)
                      ? 'text-red-400 bg-red-50 opacity-100'
                      : 'text-slate-300 hover:text-red-400 hover:bg-red-50'
                  }`}
                  title={favoritedVerses.has(`${verse.number}`) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                >
                  <svg 
                    className="w-4 h-4" 
                    fill={favoritedVerses.has(`${verse.number}`) ? 'currentColor' : 'none'}
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>
                
                {/* Note button */}
                <button
                  onClick={() => openNoteModal(verse)}
                  className={`p-2 rounded-full transition-all ${
                    versesWithNotes.has(`${verse.number}`)
                      ? 'text-amber-500 bg-amber-50 opacity-100'
                      : 'text-slate-300 hover:text-amber-500 hover:bg-amber-50'
                  }`}
                  title={versesWithNotes.has(`${verse.number}`) ? 'Editar nota' : 'Adicionar nota'}
                >
                  <svg 
                    className="w-4 h-4" 
                    fill={versesWithNotes.has(`${verse.number}`) ? 'currentColor' : 'none'}
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center pt-6 border-t border-slate-100">
          <button
            onClick={handlePreviousChapter}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-sage-green transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Anterior
          </button>
          
          <span className="text-[10px] text-slate-400 uppercase tracking-widest">
            {currentChapter.bookName} {currentChapter.chapterNumber}
          </span>
          
          <button
            onClick={handleNextChapter}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-sage-green transition-colors"
          >
            Próximo
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Note Modal */}
        {showNoteModal && selectedVerseForNote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-6 w-full max-w-md animate-in zoom-in-95 duration-200">
              <div className="mb-4">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-sage-green mb-1">
                  {currentChapter.bookName} {currentChapter.chapterNumber}:{selectedVerseForNote.number}
                </h3>
                <p className="text-sm text-slate-500 italic line-clamp-2">
                  "{selectedVerseForNote.text}"
                </p>
              </div>
              
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Escreva sua reflexão sobre este versículo..."
                className="w-full h-32 p-4 bg-slate-50 rounded-2xl border-0 resize-none focus:ring-2 focus:ring-sage-green/30 text-slate-700 text-sm leading-relaxed mb-4"
                autoFocus
              />
              
              <div className="flex gap-3">
                <button
                  onClick={saveNote}
                  className="flex-1 bg-slate-900 text-white py-3 rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-slate-800 transition-colors"
                >
                  {existingNoteId ? 'Atualizar' : 'Salvar'}
                </button>
                {existingNoteId && (
                  <button
                    onClick={deleteCurrentNote}
                    className="px-6 bg-red-50 text-red-400 py-3 rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-red-100 transition-colors"
                  >
                    Excluir
                  </button>
                )}
                <button
                  onClick={closeNoteModal}
                  className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-slate-200 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  switch (viewState) {
    case 'books':
      return renderBooks();
    case 'chapters':
      return renderChapters();
    case 'reading':
      return renderReading();
    case 'plans':
    default:
      return renderPlans();
  }
};

export default Reading;
