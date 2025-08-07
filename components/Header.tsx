
import React, { useState, useRef, useEffect } from 'react';
import type { UserProfile } from '../types';

interface HeaderProps {
    user: UserProfile | null;
    isSyncing: boolean;
    onSyncToDrive: () => void;
    onSignOut: () => void;
}

const DriveIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M7.20007 20.4L10.8 14.4H21.6L18.0001 20.4H7.20007Z"/>
        <path d="M14.4 3.59998L10.8 9.59998H3.6L7.2 3.59998H14.4Z"/>
        <path d="M3.30005 10.5L6.90004 16.5L10.5 10.5H3.30005Z"/>
    </svg>
);

const Header: React.FC<HeaderProps> = ({ user, isSyncing, onSyncToDrive, onSignOut }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const openStudioInPopup = () => {
    const url = 'https://aistudio.google.com/apps?source=user';
    const width = 800;
    const height = 600;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;
    window.open(url, 'AIStudioPopup', `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
            setIsMenuOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  return (
    <header className="bg-slate-900/50 shadow-md backdrop-blur-sm border-b border-white/10 sticky top-0 z-20">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h1 className="text-xl font-bold text-slate-200">AI Studio Projects Library</h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={openStudioInPopup}
            className="px-4 py-2 text-sm font-medium text-white bg-white/10 rounded-lg border border-white/20 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 transition-colors backdrop-blur-sm"
          >
            Open AI Studio
          </button>

          {user && (
             <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex items-center gap-2 rounded-full transition-all hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500"
                aria-haspopup="true"
                aria-expanded={isMenuOpen}
              >
                <img src={user.picture} alt={user.name} className="w-9 h-9 rounded-full" />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 origin-top-right bg-slate-800/90 backdrop-blur-lg border border-slate-700/50 rounded-lg shadow-xl ring-1 ring-black ring-opacity-5 z-30">
                  <div className="p-4 border-b border-slate-700">
                    <p className="text-sm font-semibold text-slate-200 truncate" title={user.name}>{user.name}</p>
                    <p className="text-xs text-slate-400 truncate" title={user.email}>{user.email}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <button
                      onClick={() => { onSyncToDrive(); setIsMenuOpen(false); }}
                      disabled={isSyncing}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 rounded-md flex items-center gap-3 disabled:text-slate-500 disabled:cursor-wait"
                    >
                      {isSyncing ? (
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      ) : (
                        <DriveIcon className="w-5 h-5"/>
                      )}
                      <span>{isSyncing ? 'Syncing...' : 'Sync to Drive'}</span>
                    </button>
                    <button
                      onClick={onSignOut}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 rounded-md flex items-center gap-3"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
