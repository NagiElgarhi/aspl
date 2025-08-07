
import React from 'react';
import type { FileSystemItem } from '../types';
import { ICONS } from '../constants';

interface FileCardProps {
  item: FileSystemItem;
  onRequestDelete: (id: string) => void;
  onDownload: (item: FileSystemItem) => void;
}

const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes'
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
};

const FileCard: React.FC<FileCardProps> = ({ item, onRequestDelete, onDownload }) => {
    const isImage = item.fileType?.startsWith('image/');
    const IconComponent = isImage ? ICONS.Image : ICONS.File;

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onRequestDelete(item.id);
    };

    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDownload(item);
    };

    return (
        <div className="group relative flex flex-col justify-between bg-slate-800/50 p-4 rounded-lg border border-slate-700 hover:bg-slate-700/60 transition-colors duration-200">
            <div className="flex items-start gap-3">
                <div className="w-10 h-10 flex-shrink-0 text-sky-400">
                    <IconComponent className="w-full h-full" />
                </div>
                <div className="flex-grow overflow-hidden">
                    <h3 className="text-sm font-semibold text-slate-200 truncate" title={item.title}>
                        {item.title}
                    </h3>
                    <p className="text-xs text-slate-400">
                        {item.size ? formatBytes(item.size) : '...'}
                    </p>
                </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-slate-700/50">
                <button
                    onClick={handleDownload}
                    className="px-3 py-1 text-xs font-semibold text-slate-300 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors"
                    aria-label={`Download ${item.title}`}
                >
                    Download
                </button>
                <button
                    onClick={handleDelete}
                    className="p-2 text-slate-400 rounded-md hover:bg-red-500/20 hover:text-red-400 transition-colors"
                    aria-label={`Delete ${item.title}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default FileCard;
