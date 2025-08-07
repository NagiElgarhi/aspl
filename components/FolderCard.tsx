

import React, { useState } from 'react';
import type { FileSystemItem } from '../types';
import { ICONS } from '../constants';

interface FolderCardProps {
  item: FileSystemItem;
  allItems: Record<string, FileSystemItem>;
  onNavigate: (folderId: string) => void;
  onOpenProject: (projectId: string) => void;
  onRequestDelete: (id: string) => void;
  onDrop: (draggedId: string, targetId: string) => void;
  onRequestDownload: (id: string) => void;
}

const FolderCard: React.FC<FolderCardProps> = ({ item, allItems, onNavigate, onOpenProject, onRequestDelete, onDrop, onRequestDownload }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [justDropped, setJustDropped] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const colorVariants: { [key: string]: string } = {
    blue: 'text-blue-400',
    emerald: 'text-emerald-400',
    rose: 'text-rose-400',
    amber: 'text-amber-400',
    violet: 'text-violet-400',
    sky: 'text-sky-400',
    gray: 'text-gray-400',
  };
  
  const borderDragOverVariants: { [key: string]: string } = {
    blue: 'border-blue-400',
    emerald: 'border-emerald-400',
    rose: 'border-rose-400',
    amber: 'border-amber-400',
    violet: 'border-violet-400',
    sky: 'border-sky-400',
    gray: 'border-gray-400',
  };

  const ringFocusVariants: { [key:string]: string } = {
      blue: 'focus-visible:ring-blue-500',
      emerald: 'focus-visible:ring-emerald-500',
      rose: 'focus-visible:ring-rose-500',
      amber: 'focus-visible:ring-amber-500',
      violet: 'focus-visible:ring-violet-500',
      sky: 'focus-visible:ring-sky-500',
      gray: 'focus-visible:ring-gray-500',
  };

  const itemColor = item.color || (item.type === 'folder' ? 'amber' : 'gray');
  const iconColor = colorVariants[itemColor];
  const dragOverBorder = borderDragOverVariants[itemColor];
  const ringColor = ringFocusVariants[itemColor];

  const IconComponent = item.iconName && ICONS[item.iconName] 
    ? ICONS[item.iconName] 
    : (item.type === 'folder' ? ICONS['Folder'] : ICONS['Marketing']);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRequestDelete(item.id);
  };
  
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRequestDownload(item.id);
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    e.dataTransfer.setData('application/json', JSON.stringify({ id: item.id }));
    e.dataTransfer.effectAllowed = 'move';
  };
  
  const handleClick = () => {
    if (justDropped) {
        setJustDropped(false);
        return;
    };
    if (item.type === 'folder') {
      onNavigate(item.id);
    } else if (item.type === 'project') {
      onOpenProject(item.id);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    if (item.type !== 'folder') return;
      
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data.id && data.id !== item.id) {
        onDrop(data.id, item.id);
        setJustDropped(true);
        setTimeout(() => setJustDropped(false), 50);
      }
    } catch (error) {
      console.error("Failed to parse drag data", error);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (item.type !== 'folder') return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    setIsDragOver(false);
  };
  
  const childItems = item.type === 'folder' && item.children
    ? item.children.map(id => allItems[id]).filter(Boolean)
    : [];

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={`relative group cursor-pointer rounded-xl p-6 shadow-lg transition-all duration-300
         bg-white/5 backdrop-blur-md
         border-2
         ${item.type === 'folder' ? 'border-dotted' : 'border-solid'}
         ${isDragOver ? dragOverBorder : 'border-white/10'}
         hover:border-white/30 hover:bg-white/10 hover:-translate-y-1
         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${ringColor}`}
      tabIndex={0}
      aria-label={item.title}
    >
      <style>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translate(-50%, 5px); }
            to { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.2s ease-out forwards; }
      `}</style>
      {isHovering && childItems.length > 0 && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs p-3 bg-slate-800/90 backdrop-blur-lg rounded-lg shadow-xl z-20 pointer-events-none transition-opacity duration-200 animate-fade-in-up">
          <h4 className="font-bold text-sm text-slate-200 mb-1 border-b border-slate-600 pb-1">Contains:</h4>
          <ul className="text-sm text-slate-300 space-y-1">
            {childItems.slice(0, 5).map(child => <li key={child.id} className="truncate">{child.title}</li>)}
            {childItems.length > 5 && <li className="text-slate-400">...and {childItems.length - 5} more</li>}
          </ul>
        </div>
      )}

      {item.driveId && (
          <div className="absolute top-3 left-3" title="Synced with Google Drive">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M15.511 7.72a1 1 0 011.056.09l3 3a1 1 0 01-1.554 1.268l-2.22-2.22-1.334 1.026a1 1 0 01-1.226-1.584l2.278-1.75zM4.72 9.444a1 1 0 011.584-1.226l1.026 1.334-2.22-2.22a1 1 0 011.268-1.554l3 3a1 1 0 01.09 1.056L8.13 13.82l-2.01-2.01a1 1 0 011.414-1.414l.6.6 2.01 2.01-3.21 4.172a1 1 0 01-1.584 1.226L2.09 15.13a1 1 0 01-.09-1.056l2.72-6.63z" clipRule="evenodd" />
                <path d="M10 3a7 7 0 100 14 7 7 0 000-14zM2 10a8 8 0 1116 0 8 8 0 01-16 0z" />
              </svg>
          </div>
      )}


      <div className="absolute top-3 right-3 flex gap-2">
        <button
          onClick={handleDownload}
          className="w-8 h-8 rounded-full bg-slate-800/70 text-slate-400 flex items-center justify-center transition-all duration-300 hover:bg-sky-500/80 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 z-10"
          aria-label={`Download ${item.title}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>
        <button
          onClick={handleDelete}
          className="w-8 h-8 rounded-full bg-slate-800/70 text-slate-400 flex items-center justify-center transition-all duration-300 hover:bg-red-500/80 hover:text-white focus:outline-none focus:ring-2 focus:ring-red-500 z-10"
          aria-label={`Delete ${item.title}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col h-full pointer-events-none">
        <div className={`w-12 h-12 ${iconColor}`}>
          {IconComponent && <IconComponent className="w-full h-full" />}
        </div>
        <div className="mt-4 flex-grow">
          <h3 className="text-lg font-semibold text-slate-100 break-words">{item.title}</h3>
          {item.description && <p className="mt-1 text-sm text-slate-400">{item.description}</p>}
        </div>
        <div className="mt-4">
          <span className={`text-sm font-medium ${colorVariants[itemColor] || 'text-blue-400'}`}>
            {item.type === 'folder' ? 'Open Folder' : 'Open Project'} &rarr;
          </span>
        </div>
      </div>
    </div>
  );
};

export default FolderCard;