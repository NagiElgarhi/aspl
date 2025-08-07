import React from 'react';

const Header: React.FC = () => {

  const openStudioInPopup = () => {
    const url = 'https://aistudio.google.com/apps?source=user';
    const width = 800;
    const height = 600;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;
    window.open(url, 'AIStudioPopup', `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`);
  };

  return (
    <header className="bg-slate-900/50 shadow-md backdrop-blur-sm border-b border-white/10 sticky top-0 z-20">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h1 className="text-xl font-bold text-slate-200">AI Studio Projects Library</h1>
        </div>
        <button 
          onClick={openStudioInPopup}
          className="px-4 py-2 text-sm font-medium text-white bg-white/10 rounded-lg border border-white/20 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 transition-colors backdrop-blur-sm"
        >
          Open AI Studio
        </button>
      </div>
    </header>
  );
};

export default Header;