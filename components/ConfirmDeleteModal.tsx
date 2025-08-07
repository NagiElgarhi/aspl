
import React from 'react';
import type { FileSystemItem } from '../types';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  item: FileSystemItem | null;
  allItems: Record<string, FileSystemItem> | null;
}

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({ isOpen, onClose, onConfirm, item, allItems }) => {
  if (!isOpen || !item) {
    return null;
  }

  const childItems = item.children
    ?.map(id => allItems?.[id])
    .filter((child): child is FileSystemItem => !!child);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4 backdrop-blur-sm animate-fade-in"
      aria-modal="true"
      role="dialog"
      onClick={onClose}
    >
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
      `}</style>
      <div
        className="bg-slate-900/70 border border-slate-700/50 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto flex flex-col backdrop-blur-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-rose-500/20">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
            <div>
                 <h2 className="text-2xl font-bold text-slate-100">Confirm Deletion</h2>
                 <p className="text-slate-400 mt-1">This action is permanent and cannot be undone.</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
            <p className="text-slate-300 text-lg">
                Are you sure you want to delete <span className="font-bold text-rose-400">{`"${item.title}"`}</span>?
            </p>
            
            {childItems && childItems.length > 0 && (
                <div className="bg-slate-800/50 p-4 rounded-lg">
                    <p className="font-semibold text-slate-300">This will also permanently delete {childItems.length} contained item(s):</p>
                    <ul className="list-disc list-inside mt-2 text-slate-400 max-h-40 overflow-y-auto pr-2">
                        {childItems.map(child => (
                            <li key={child.id} className="truncate">{child.title}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>

        <div className="flex justify-end items-center p-6 bg-slate-900/50 border-t border-slate-700/50 rounded-b-2xl space-x-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-300 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-6 py-2 text-sm font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-rose-500"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
