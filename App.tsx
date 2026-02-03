import React, { useState } from 'react';
import Home from './components/Home';
import Reading from './components/Reading';
import Search from './components/Search';
import Profile from './components/Profile';
import Favorites from './components/Favorites';
import Notes from './components/Notes';

type ViewType = 'INÍCIO' | 'LEITURA' | 'PESQUISA' | 'PERFIL' | 'FAVORITES' | 'NOTES';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('INÍCIO');

  const handleNavigate = (view: string) => {
    if (view === 'FAVORITES' || view === 'NOTES' || 
        view === 'INÍCIO' || view === 'LEITURA' || view === 'PESQUISA' || view === 'PERFIL') {
      setCurrentView(view as ViewType);
    }
  };

  const handleBackToHome = () => {
    setCurrentView('INÍCIO');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'INÍCIO':
        return <Home onNavigate={handleNavigate} />;
      case 'LEITURA':
        return <Reading />;
      case 'PESQUISA':
        return <Search />;
      case 'PERFIL':
        return <Profile />;
      case 'FAVORITES':
        return <Favorites onClose={handleBackToHome} />;
      case 'NOTES':
        return <Notes onClose={handleBackToHome} />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  const isNavView = (view: ViewType): boolean => {
    return view === 'INÍCIO' || view === 'LEITURA' || view === 'PESQUISA' || view === 'PERFIL';
  };

  const navItems: ViewType[] = ['INÍCIO', 'LEITURA', 'PESQUISA', 'PERFIL'];

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-white border-x border-slate-50 shadow-sm">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md pb-4 pt-10 px-6 header-glow">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl tracking-tight text-slate-800 font-extralight">
            Bom dia, Grace
          </h1>
          <div 
            className="h-10 w-10 rounded-full bg-sage-green flex items-center justify-center shadow-sm cursor-pointer transition-transform hover:scale-105"
            onClick={() => setCurrentView('PERFIL')}
          >
            <span className="text-white text-[9px] tracking-widest font-medium leading-none">USF</span>
          </div>
        </div>

        {isNavView(currentView) && (
          <nav>
            <ul className="flex justify-between items-center text-xs font-semibold tracking-widest text-slate-500 uppercase">
              {navItems.map((view) => (
                <li key={view}>
                  <button
                    onClick={() => setCurrentView(view)}
                    className={`pb-1 transition-all duration-300 border-b ${
                      currentView === view 
                        ? 'text-slate-900 border-slate-900' 
                        : 'text-slate-400 border-transparent hover:text-slate-600'
                    }`}
                  >
                    {view}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-6 pt-8 pb-12 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
