

import React, { useState, useCallback, useRef } from 'react';
import type { FileSystemItem } from '../types';
import FileCard from './FileCard';

interface ProjectViewProps {
  project: FileSystemItem;
  files: FileSystemItem[];
  onBack: () => void;
  onFileUpload: (files: FileList, projectId: string) => Promise<void>;
  onFileRequestDelete: (fileId: string) => void;
  onFileDownload: (item: FileSystemItem) => void;
  onProjectDownload: (projectId: string) => void;
}

const ProjectView: React.FC<ProjectViewProps> = ({ project, files, onBack, onFileUpload, onFileRequestDelete, onFileDownload, onProjectDownload }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsUploading(true);
    try {
      await onFileUpload(fileList, project.id);
    } catch (error) {
      console.error("Upload failed", error);
      alert("File upload failed.");
    } finally {
      setIsUploading(false);
       if (fileInputRef.current) fileInputRef.current.value = "";
       if (folderInputRef.current) folderInputRef.current.value = "";
    }
  };

  const handleDragEvents = (e: React.DragEvent, over: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(over);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    handleDragEvents(e, false);
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      handleUpload(droppedFiles);
    }
  };

  return (
    <div>
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <div className="flex-grow">
                 <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Back to Explorer</span>
                </button>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-100">{project.title}</h1>
                <p className="mt-2 text-lg text-slate-400">
                    {project.description || 'Add your files to this project.'}
                </p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => onProjectDownload(project.id)} disabled={isUploading} className="px-4 py-2 text-sm font-semibold text-white bg-violet-600/80 rounded-lg hover:bg-violet-700/80 disabled:bg-slate-500 transition-colors backdrop-blur-sm border border-violet-500/50">
                    Download Project
                </button>
                <input type="file" multiple ref={fileInputRef} onChange={(e) => handleUpload(e.target.files)} className="hidden" />
                <input type="file" {...{ webkitdirectory: "", directory: "" }} ref={folderInputRef} onChange={(e) => handleUpload(e.target.files)} className="hidden" />
                <button onClick={() => folderInputRef.current?.click()} disabled={isUploading} className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600/80 rounded-lg hover:bg-emerald-700/80 disabled:bg-slate-500 transition-colors backdrop-blur-sm border border-emerald-500/50">
                    Upload Folder
                </button>
                <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="px-4 py-2 text-sm font-semibold text-white bg-blue-600/80 rounded-lg hover:bg-blue-700/80 disabled:bg-slate-500 transition-colors backdrop-blur-sm border border-blue-500/50">
                    {isUploading ? 'Uploading...' : 'Upload Files'}
                </button>
            </div>
        </div>
        
        <div 
            onDragEnter={(e) => handleDragEvents(e, true)}
            onDragLeave={(e) => handleDragEvents(e, false)}
            onDragOver={(e) => handleDragEvents(e, true)}
            onDrop={handleDrop}
            className={`min-h-[400px] p-2 -m-2 rounded-lg transition-colors ${isDragOver ? 'bg-slate-700/50' : ''}`}
        >
            {files.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {files.map(file => (
                        <FileCard key={file.id} item={file} onRequestDelete={() => onFileRequestDelete(file.id)} onDownload={onFileDownload} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 px-6 border-2 border-dashed border-slate-700 rounded-xl bg-slate-900/50 h-full flex flex-col justify-center items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="mt-4 text-xl font-semibold text-slate-300">Project is empty</h3>
                    <p className="mt-2 text-slate-400">Drag and drop files here or use the upload buttons.</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default ProjectView;