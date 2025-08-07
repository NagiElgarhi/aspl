import React, { useState, useEffect, useRef } from 'react';
import type { UserProfile } from '../types';

interface HeaderProps {
    userProfile: UserProfile | null;
    onSignOut: () => void;
    onSync: () => void;
    syncStatus: 'idle' | 'syncing' | 'success' | 'error';
    isGoogleClientReady: boolean;
}

const SyncIcon: React.FC<{ status: HeaderProps['syncStatus'] }> = ({ status }) => {
    switch (status) {
        case 'syncing':
            return <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>;
        case 'success':
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
        case 'error':
             return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
        default:
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 4l5 5M20 20l-5-5" /></svg>;
    }
};

const Header: React.FC<HeaderProps> = ({ userProfile, onSignOut, onSync, syncStatus, isGoogleClientReady }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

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
          <h1 className="text-xl font-bold text-slate-200">Project Manager Library</h1>
        </div>
        <div className="relative">
            {userProfile ? (
                 <div ref={menuRef}>
                    <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="w-10 h-10 rounded-full overflow-hidden border-2 border-slate-600 hover:border-blue-500 transition-colors">
                        <img src={userProfile.picture} alt={userProfile.name} referrerPolicy="no-referrer" />
                    </button>
                    {isMenuOpen && (
                        <div className="absolute top-full right-0 mt-2 w-72 bg-slate-800/90 backdrop-blur-lg border border-slate-700 rounded-lg shadow-2xl z-30">
                            <div className="p-4 border-b border-slate-700 flex items-center gap-3">
                                <img src={userProfile.picture} alt={userProfile.name} className="w-12 h-12 rounded-full" referrerPolicy="no-referrer" />
                                <div className="overflow-hidden">
                                    <p className="font-semibold text-slate-200 truncate">{userProfile.name}</p>
                                    <p className="text-sm text-slate-400 truncate">{userProfile.email}</p>
                                </div>
                            </div>
                            <div className="p-2">
                                <button
                                    onClick={() => { onSync(); setIsMenuOpen(false); }}
                                    disabled={syncStatus === 'syncing'}
                                    className="w-full flex items-center gap-3 px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-700/70 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <SyncIcon status={syncStatus} />
                                    <span>{syncStatus === 'syncing' ? 'Syncing...' : 'Sync Now'}</span>
                                </button>
                                <button onClick={onSignOut} className="w-full flex items-center gap-3 px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-700/70 rounded-md transition-colors">
                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <button
                    onClick={onSync}
                    disabled={!isGoogleClientReady || syncStatus === 'syncing'}
                    className="px-4 py-2 flex items-center gap-2 font-semibold text-white bg-white/10 rounded-lg border border-white/20 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-wait"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" /></svg>
                    <span>Sync with Google Drive</span>
                </button>
            )}
        </div>
      </div>
    </header>
  );
};

export default Header;