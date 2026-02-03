import { BibleBook, BibleChapter, BibleVerse, BibleReference } from '../types';

// Bible data from thiagobodruk/bible GitHub repository
const BIBLE_JSON_URL = 'https://raw.githubusercontent.com/thiagobodruk/bible/master/json/pt_acf.json';

let bibleCache: BibleBook[] | null = null;

export const fetchBibleData = async (): Promise<BibleBook[]> => {
  if (bibleCache) {
    return bibleCache;
  }

  try {
    const response = await fetch(BIBLE_JSON_URL);
    if (!response.ok) {
      throw new Error('Failed to fetch Bible data');
    }
    const data = await response.json();
    bibleCache = data;
    return data;
  } catch (error) {
    console.error('Error fetching Bible data:', error);
    // Return a minimal fallback for Genesis 1
    return [{
      abbrev: 'gn',
      name: 'Gênesis',
      chapters: [
        ['No princípio criou Deus os céus e a terra.', 'E a terra era sem forma e vazia; e havia trevas sobre a face do abismo; e o Espírito de Deus se movia sobre a face das águas.', 'E disse Deus: Haja luz; e houve luz.', 'E viu Deus que era boa a luz; e fez Deus separação entre a luz e as trevas.', 'E Deus chamou à luz Dia; e às trevas chamou Noite. E foi a tarde e a manhã, o dia primeiro.']
      ]
    }];
  }
};

export const getBooks = async (): Promise<BibleBook[]> => {
  const bible = await fetchBibleData();
  return bible;
};

export const getBook = async (abbrev: string): Promise<BibleBook | null> => {
  const bible = await fetchBibleData();
  return bible.find(book => book.abbrev === abbrev) || null;
};

export const getChapter = async (abbrev: string, chapterNumber: number): Promise<BibleChapter | null> => {
  const book = await getBook(abbrev);
  if (!book || chapterNumber < 1 || chapterNumber > book.chapters.length) {
    return null;
  }
  
  const verses = book.chapters[chapterNumber - 1];
  return {
    bookAbbrev: abbrev,
    bookName: book.name,
    chapterNumber,
    verses: verses.map((text, index) => ({
      number: index + 1,
      text
    }))
  };
};

export const getVerse = async (abbrev: string, chapterNumber: number, verseNumber: number): Promise<BibleVerse | null> => {
  const chapter = await getChapter(abbrev, chapterNumber);
  if (!chapter || verseNumber < 1 || verseNumber > chapter.verses.length) {
    return null;
  }
  
  const verse = chapter.verses[verseNumber - 1];
  return {
    ...verse,
    bookAbbrev: abbrev,
    bookName: chapter.bookName,
    chapterNumber
  };
};

export const formatReference = (reference: BibleReference): string => {
  return `${reference.bookName} ${reference.chapter}:${reference.verse}`;
};

// Reading progress management
const PROGRESS_KEY = 'grace_bible_progress';

export interface ReadingProgress {
  bookAbbrev: string;
  bookName: string;
  chapter: number;
  timestamp: number;
}

export const saveReadingProgress = (progress: ReadingProgress): void => {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
};

export const getReadingProgress = (): ReadingProgress | null => {
  const stored = localStorage.getItem(PROGRESS_KEY);
  return stored ? JSON.parse(stored) : null;
};

// Get next chapter reference
export const getNextChapter = async (currentAbbrev: string, currentChapter: number): Promise<{ abbrev: string; chapter: number } | null> => {
  const bible = await fetchBibleData();
  const bookIndex = bible.findIndex(b => b.abbrev === currentAbbrev);
  
  if (bookIndex === -1) return null;
  
  const currentBook = bible[bookIndex];
  
  // Check if there's another chapter in the current book
  if (currentChapter < currentBook.chapters.length) {
    return { abbrev: currentAbbrev, chapter: currentChapter + 1 };
  }
  
  // Check if there's a next book
  if (bookIndex < bible.length - 1) {
    return { abbrev: bible[bookIndex + 1].abbrev, chapter: 1 };
  }
  
  return null;
};

// Get previous chapter reference
export const getPreviousChapter = async (currentAbbrev: string, currentChapter: number): Promise<{ abbrev: string; chapter: number } | null> => {
  const bible = await fetchBibleData();
  const bookIndex = bible.findIndex(b => b.abbrev === currentAbbrev);
  
  if (bookIndex === -1) return null;
  
  // Check if there's a previous chapter in the current book
  if (currentChapter > 1) {
    return { abbrev: currentAbbrev, chapter: currentChapter - 1 };
  }
  
  // Check if there's a previous book
  if (bookIndex > 0) {
    const previousBook = bible[bookIndex - 1];
    return { abbrev: previousBook.abbrev, chapter: previousBook.chapters.length };
  }
  
  return null;
};
